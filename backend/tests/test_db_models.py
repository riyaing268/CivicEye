from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.db.base import Base
from app.models import Detection, Report, StatusHistory, User


def test_user_report_detections_and_history_relationships() -> None:
    engine = create_engine("sqlite:///:memory:", connect_args={"check_same_thread": False})
    Base.metadata.create_all(bind=engine)
    TestingSession = sessionmaker(bind=engine)

    with TestingSession() as session:
        user = User(
            name="Aarav Citizen",
            email="aarav@example.com",
            password_hash="hashed-secret",
            role="citizen",
        )
        session.add(user)
        session.flush()

        report = Report(
            user_id=user.id,
            image_url="/uploads/sample.jpg",
            latitude=19.0760,
            longitude=72.8777,
            damage_type="D40",
            confidence=0.88,
            status="pending",
        )
        session.add(report)
        session.flush()

        det1 = Detection(
            report_id=report.id,
            class_name="D40",
            confidence=0.88,
            bounding_box={"x1": 10.0, "y1": 20.0, "x2": 100.0, "y2": 90.0},
        )
        det2 = Detection(
            report_id=report.id,
            class_name="D00",
            confidence=0.71,
            bounding_box={"x1": 120.0, "y1": 40.0, "x2": 220.0, "y2": 180.0},
        )
        history = StatusHistory(
            report_id=report.id,
            old_status="pending",
            new_status="in_progress",
        )
        session.add_all([det1, det2, history])
        session.commit()

        saved_report = session.query(Report).filter_by(id=report.id).one()
        assert saved_report.user.email == "aarav@example.com"
        assert len(saved_report.detections) == 2
        assert {d.class_name for d in saved_report.detections} == {"D40", "D00"}
        assert len(saved_report.status_history) == 1
        assert saved_report.status_history[0].new_status == "in_progress"
