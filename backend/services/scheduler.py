
from apscheduler.schedulers.background import BackgroundScheduler

from database import get_db_connection, get_settings
from services.health_service import run_health_check


scheduler = BackgroundScheduler()


def monitor_all_applications():
    settings = get_settings()

    if not settings["monitoring_enabled"]:
        print("Automatic monitoring is currently disabled.")
        return

    connection = get_db_connection()

    try:
        applications = connection.execute(
            "SELECT id, name FROM applications"
        ).fetchall()

        application_list = [dict(app) for app in applications]

    finally:
        connection.close()

    for application in application_list:
        try:
            result = run_health_check(application["id"])

            print(
                f"Application: {application['name']} | "
                f"Status: {result['status']} | "
                f"Response Time: {result['response_time_ms']} ms"
            )

        except Exception as error:
            print(
                f"Monitoring failed for {application['name']}: {error}"
            )


def configure_scheduler():
    settings = get_settings()

    if not settings["monitoring_enabled"]:
        if scheduler.running:
            scheduler.pause_job("application_health_monitor")

        print("Automatic monitoring is disabled.")
        return

    interval = settings["monitoring_interval_seconds"]

    if scheduler.running:
        scheduler.add_job(
            monitor_all_applications,
            trigger="interval",
            seconds=interval,
            id="application_health_monitor",
            replace_existing=True,
        )

        scheduler.resume_job("application_health_monitor")

    else:
        scheduler.add_job(
            monitor_all_applications,
            trigger="interval",
            seconds=interval,
            id="application_health_monitor",
            replace_existing=True,
        )

    print(
        f"Monitoring scheduler configured: every {interval} seconds."
    )


def start_scheduler():
    if not scheduler.running:
        settings = get_settings()

        if settings["monitoring_enabled"]:
            scheduler.add_job(
                monitor_all_applications,
                trigger="interval",
                seconds=settings["monitoring_interval_seconds"],
                id="application_health_monitor",
                replace_existing=True,
            )

        scheduler.start()

        print("CloudOps Sentinel scheduler started!")


def stop_scheduler():
    if scheduler.running:
        scheduler.shutdown()
        print("CloudOps Sentinel scheduler stopped!")
