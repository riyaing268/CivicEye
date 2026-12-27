from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func
from sqlalchemy.orm import Session, selectinload

from app.api.deps import get_current_user, require_admin
from app.db.session import get_db
from app.models.detection import Detection
from app.models.report import Report
from app.models.status_history import StatusHistory
from app.models.user import User
from app.schemas.report import (
    ReportCreate,
    ReportResponse,
    ReportStatsResponse,
    StatusUpdateRequest,
)

router = APIRouter(prefix="/reports", tags=["Reports"])


def _build_stats(db: Session, user_id: int | None = None) -> ReportStatsResponse:
    query = db.query(Report.status, func.count(Report.id))
    if user_id is not None:
        query = query.filter(Report.user_id == user_id)
    rows = query.group_by(Report.status).all()
    counts = {row[0]: int(row[1]) for row in rows}
    total = sum(counts.values())
    return ReportStatsResponse(
        total=total,
        pending=counts.get("pending", 0),
        in_progress=counts.get("in_progress", 0),
        resolved=counts.get("resolved", 0),
        rejected=counts.get("rejected", 0),
    )


@router.post(
    "",
    response_model=ReportResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Submit a new road damage report",
)
def create_report(
    payload: ReportCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Report:
    damage_type = payload.damage_type
    confidence = payload.confidence
    if payload.detections and (damage_type in ("unknown", "pending_detection") or confidence is None):
        top = max(payload.detections, key=lambda d: d.confidence)
        damage_type = top.class_name
        confidence = top.confidence

    report = Report(
        user_id=current_user.id,
        image_url=payload.image_url,
        latitude=payload.latitude,
        longitude=payload.longitude,
        damage_type=damage_type,
        confidence=confidence,
        status="pending",
    )
    db.add(report)
    db.flush()

    for det in payload.detections:
        db.add(
            Detection(
                report_id=report.id,
                class_name=det.class_name,
                confidence=det.confidence,
                bounding_box=det.bounding_box.model_dump(),
            )
        )

    db.add(StatusHistory(report_id=report.id, old_status="new", new_status="pending"))
    db.commit()

    return (
        db.query(Report)
        .options(selectinload(Report.detections), selectinload(Report.status_history))
        .filter(Report.id == report.id)
        .one()
    )


@router.get("/my", response_model=list[ReportResponse], summary="List current user's reports")
def list_my_reports(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Report]:
    return (
        db.query(Report)
        .options(selectinload(Report.detections), selectinload(Report.status_history))
        .filter(Report.user_id == current_user.id)
        .order_by(Report.created_at.desc())
        .all()
    )


@router.get(
    "/my/stats",
    response_model=ReportStatsResponse,
    summary="Get dashboard statistics for the current citizen",
)
def my_report_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ReportStatsResponse:
    return _build_stats(db, user_id=current_user.id)


@router.get(
    "/stats/admin",
    response_model=ReportStatsResponse,
    summary="Get global dashboard statistics (admin only)",
)
def admin_report_stats(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> ReportStatsResponse:
    return _build_stats(db)


@router.get("", response_model=list[ReportResponse], summary="List all reports (admin only)")
def list_all_reports(
    report_status: str | None = Query(default=None, alias="status"),
    damage_type: str | None = Query(default=None),
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> list[Report]:
    query = db.query(Report).options(
        selectinload(Report.detections),
        selectinload(Report.status_history),
    )
    if report_status:
        query = query.filter(Report.status == report_status)
    if damage_type:
        query = query.filter(Report.damage_type == damage_type)
    return query.order_by(Report.created_at.desc()).all()


@router.get("/{report_id}", response_model=ReportResponse, summary="Fetch a single report")
def get_report(
    report_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Report:
    report = (
        db.query(Report)
        .options(selectinload(Report.detections), selectinload(Report.status_history))
        .filter(Report.id == report_id)
        .first()
    )
    if report is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Report not found")

    if current_user.role != "admin" and report.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to view this report",
        )
    return report


@router.patch(
    "/{report_id}/status",
    response_model=ReportResponse,
    summary="Update a report's status (admin only)",
)
def update_report_status(
    report_id: int,
    payload: StatusUpdateRequest,
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> Report:
    report = db.query(Report).filter(Report.id == report_id).first()
    if report is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Report not found")

    old_status = report.status
    if old_status != payload.status:
        report.status = payload.status
        db.add(
            StatusHistory(
                report_id=report.id,
                old_status=old_status,
                new_status=payload.status,
            )
        )
        db.commit()

    return (
        db.query(Report)
        .options(selectinload(Report.detections), selectinload(Report.status_history))
        .filter(Report.id == report.id)
        .one()
    )
