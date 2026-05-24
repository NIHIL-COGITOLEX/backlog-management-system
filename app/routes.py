from fastapi import APIRouter, Request, Body
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.templating import Jinja2Templates

from app.calculator import calculate_backlog

from app.database import SessionLocal
from app.models import BacklogRecord

import csv

from fastapi.responses import StreamingResponse

from io import StringIO

from sqlalchemy import and_

router = APIRouter()

templates = Jinja2Templates(directory="app/templates")


# =========================
# HOME PAGE
# =========================

@router.get("/", response_class=HTMLResponse)
async def home(request: Request):

    return templates.TemplateResponse(
        request=request,
        name="index.html"
    )


# =========================
# REPORTS PAGE
# =========================

@router.get("/reports", response_class=HTMLResponse)
async def reports_page(request: Request):

    return templates.TemplateResponse(
        request=request,
        name="reports.html"
    )


# =========================
# LEADERBOARD PAGE
# =========================

@router.get("/leaderboard", response_class=HTMLResponse)
async def leaderboard_page(request: Request):

    return templates.TemplateResponse(
        request=request,
        name="leaderboard.html"
    )


# =========================
# INSIGHTS PAGE
# =========================

@router.get("/insights", response_class=HTMLResponse)
async def insights_page(request: Request):

    return templates.TemplateResponse(
        request=request,
        name="insights.html"
    )


# =========================
# TEAMS PAGE
# =========================

@router.get("/teams", response_class=HTMLResponse)
async def teams_page(request: Request):

    return templates.TemplateResponse(
        request=request,
        name="teams.html"
    )


# =========================
# CALCULATE BACKLOG
# =========================

@router.post("/calculate")
async def calculate(data: list = Body(...)):

    results = []

    for employee in data:

        try:

            target = float(
                employee.get("target") or 0
            )

            prev_backlog = float(
                employee.get("prev_backlog") or 0
            )

            disbursed = float(
                employee.get("disbursed") or 0
            )

            cashback = float(
                employee.get("cashback") or 0
            )

            result = calculate_backlog(
                target=target,
                prev_backlog=prev_backlog,
                disbursed=disbursed,
                cashback=cashback
            )

            results.append({

                "month": employee.get(
                    "month", ""
                ),

                "employee_name": employee.get(
                    "employee_name", ""
                ),

                "team_leader": employee.get(
                    "team_leader", ""
                ),

                "branch": employee.get(
                    "branch", ""
                ),

                "target": target,

                "prev_backlog": prev_backlog,

                "disbursed": disbursed,

                "cashback": cashback,

                "effective_disbursed": result[
                    "effective_disbursed"
                ],

                "new_backlog": result[
                    "new_backlog"
                ]
            })

        except Exception as e:

            results.append({

                "employee_name": employee.get(
                    "employee_name", ""
                ),

                "error": str(e)
            })

    return JSONResponse(content=results)


# =========================
# SAVE REPORT
# =========================

@router.post("/save-report")
async def save_report(data: list = Body(...)):

    db = SessionLocal()

    try:

        for employee in data:

            target = float(
                employee.get("target") or 0
            )

            prev_backlog = float(
                employee.get("prev_backlog") or 0
            )

            disbursed = float(
                employee.get("disbursed") or 0
            )

            cashback = float(
                employee.get("cashback") or 0
            )

            result = calculate_backlog(
                target=target,
                prev_backlog=prev_backlog,
                disbursed=disbursed,
                cashback=cashback
            )

            existing = db.query(BacklogRecord).filter(

                and_(

                    BacklogRecord.month == employee.get("month"),

                    BacklogRecord.employee_name == employee.get(
                        "employee_name"
                    )
                )

            ).first()

            if existing:

                return {
                    "error":
                    f"{employee.get('employee_name')} already exists for {employee.get('month')}"
                }

            record = BacklogRecord(

                month=employee.get(
                    "month"
                ),

                employee_name=employee.get(
                    "employee_name"
                ),

                team_leader=employee.get(
                    "team_leader"
                ),

                branch=employee.get(
                    "branch"
                ),

                target=target,

                prev_backlog=prev_backlog,

                disbursed=disbursed,

                cashback=cashback,

                effective_disbursed=result[
                    "effective_disbursed"
                ],

                new_backlog=result[
                    "new_backlog"
                ]
            )

            db.add(record)

        db.commit()

        return {
            "message": "Report saved successfully"
        }

    except Exception as e:

        return {
            "error": str(e)
        }

    finally:

        db.close()

@router.get("/export-reports")
async def export_reports():

    db = SessionLocal()

    try:

        latest = db.query(
            BacklogRecord.month
        ).order_by(
            BacklogRecord.month.desc()
        ).first()

        if not latest:

            return {
                "error": "No reports found"
            }

        latest_month = latest[0]

        records = db.query(
            BacklogRecord
        ).filter(

            BacklogRecord.month == latest_month

        ).all()

        output = StringIO()

        writer = csv.writer(output)

        writer.writerow([
            "Month",
            "Employee",
            "Leader",
            "Branch",
            "Target",
            "Backlog"
        ])

        for r in records:

            writer.writerow([

                r.month,

                r.employee_name,

                r.team_leader,

                r.branch,

                r.target,

                r.new_backlog
            ])

        output.seek(0)

        return StreamingResponse(

            iter([output.getvalue()]),

            media_type="text/csv",

            headers={

                "Content-Disposition":
                f"attachment; filename={latest_month}_report.csv"
            }
        )

    finally:

        db.close()
        
# =========================
# GET REPORTS
# =========================

@router.get("/get-reports")
async def get_reports():

    db = SessionLocal()

    try:

        records = db.query(
            BacklogRecord
        ).all()

        results = []

        for r in records:

            results.append({

                "id": r.id,

                "month": r.month,

                "employee_name": r.employee_name,

                "team_leader": r.team_leader,

                "branch": r.branch,

                "target": r.target,

                "prev_backlog": r.prev_backlog,

                "disbursed": r.disbursed,

                "cashback": r.cashback,

                "effective_disbursed":
                    r.effective_disbursed,

                "new_backlog":
                    r.new_backlog
            })

        return JSONResponse(
            content=results
        )

    except Exception as e:

        return JSONResponse(
            content={
                "error": str(e)
            }
        )

    finally:

        db.close()