"""
Generate PowerPoint presentation for Module 2: Predictive Maintenance System.
Uses python-pptx with professional styling and color palettes.
"""
import os
import pptx
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

def create_deck(output_path: str):
    prs = pptx.Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    # Color Palette
    DARK_BG = RGBColor(15, 23, 42)       # Slate 900
    LIGHT_BG = RGBColor(248, 250, 252)   # Slate 50
    CARD_BG = RGBColor(255, 255, 255)
    CARD_BORDER = RGBColor(226, 232, 240)
    PRIMARY = RGBColor(79, 70, 229)      # Indigo 600
    ACCENT_SKY = RGBColor(14, 165, 233)  # Sky 500
    ACCENT_EMERALD = RGBColor(16, 185, 129) # Emerald 500
    ACCENT_ROSE = RGBColor(225, 29, 72)  # Rose 600
    TEXT_MAIN = RGBColor(15, 23, 42)
    TEXT_MUTED = RGBColor(100, 116, 139)
    TEXT_LIGHT = RGBColor(241, 245, 249)

    def add_header(slide, title_text, category_text):
        # Category pill
        pill = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(0.5), Inches(3.2), Inches(0.35))
        pill.fill.solid()
        pill.fill.fore_color.rgb = RGBColor(238, 242, 255)
        pill.line.color.rgb = RGBColor(199, 210, 254)
        tf = pill.text_frame
        tf.word_wrap = True
        tf.vertical_anchor = MSO_ANCHOR.MIDDLE
        p = tf.paragraphs[0]
        p.text = category_text.upper()
        p.font.size = Pt(10)
        p.font.bold = True
        p.font.color.rgb = PRIMARY
        p.font.name = "Arial"

        # Title
        title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.9), Inches(11.7), Inches(0.7))
        tf_title = title_box.text_frame
        tf_title.word_wrap = True
        p_title = tf_title.paragraphs[0]
        p_title.text = title_text
        p_title.font.size = Pt(22)
        p_title.font.bold = True
        p_title.font.color.rgb = TEXT_MAIN
        p_title.font.name = "Arial"

    # ==================== SLIDE 1: Title Slide ====================
    slide1 = prs.slides.add_slide(blank_layout)
    bg1 = slide1.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(7.5))
    bg1.fill.solid()
    bg1.fill.fore_color.rgb = DARK_BG
    bg1.line.fill.background()

    # Title card inner
    tcard = slide1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(1.2), Inches(1.2), Inches(10.933), Inches(5.1))
    tcard.fill.solid()
    tcard.fill.fore_color.rgb = RGBColor(30, 41, 59)
    tcard.line.color.rgb = RGBColor(51, 65, 85)

    tb = slide1.shapes.add_textbox(Inches(1.8), Inches(1.8), Inches(9.7), Inches(3.8))
    tf = tb.text_frame
    tf.word_wrap = True

    p0 = tf.paragraphs[0]
    p0.text = "AGENTIC FACILITYOPS AI PLATFORM"
    p0.font.size = Pt(13)
    p0.font.bold = True
    p0.font.color.rgb = ACCENT_SKY
    p0.font.name = "Arial"

    p1 = tf.add_paragraph()
    p1.text = "Module 2: Predictive Maintenance System"
    p1.font.size = Pt(32)
    p1.font.bold = True
    p1.font.color.rgb = RGBColor(255, 255, 255)
    p1.font.name = "Arial"

    p2 = tf.add_paragraph()
    p2.text = "Autonomous Multi-Sensor Telemetry Monitoring, ISO 10816 Condition Scoring & AI4I RUL Forecasting"
    p2.font.size = Pt(14)
    p2.font.color.rgb = RGBColor(203, 213, 225)
    p2.font.name = "Arial"

    p3 = tf.add_paragraph()
    p3.text = "\nMilestone 2 Delivery (Weeks 3–4)  ·  Python 3.13 Modular Backend + React/TypeScript UI  ·  Zero External API Keys"
    p3.font.size = Pt(11)
    p3.font.color.rgb = RGBColor(148, 163, 184)
    p3.font.name = "Arial"

    # ==================== SLIDE 2: Objectives & Requirements ====================
    slide2 = prs.slides.add_slide(blank_layout)
    add_header(slide2, "Module 2 Scope, Objectives & Evaluation Criteria", "Milestone 2 Overview")

    cards_s2 = [
        ("Problem Statement", "Industrial equipment (Chillers, Pumps, Elevators, CRACs) suffers unpredicted mechanical wear, vibration anomalies, and thermal overstrain. Traditional schedule-based maintenance causes costly catastrophic failures ($85k+) and excessive downtime.", PRIMARY),
        ("Autonomous Maintenance Agent", "Continuously monitors multi-parameter telemetry (vibration RMS, temperature, RPM, torque, tool wear), runs ISO 10816 health scoring, forecasts Remaining Useful Life (RUL), and autonomously dispatches work orders.", ACCENT_SKY),
        ("Key Evaluation Criteria", "1. Asset monitoring operational across fleet.\n2. Maintenance predictions generated successfully (RUL & failure risk).\n3. Equipment health scoring functional (0-100%).\n4. Real-time condition distribution and downtime reduction >34%.", ACCENT_EMERALD),
    ]

    for i, (head, body, col) in enumerate(cards_s2):
        x = Inches(0.8 + i * 3.95)
        shape = slide2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, Inches(1.8), Inches(3.8), Inches(4.8))
        shape.fill.solid()
        shape.fill.fore_color.rgb = CARD_BG
        shape.line.color.rgb = CARD_BORDER
        tf = shape.text_frame
        tf.word_wrap = True
        p_head = tf.paragraphs[0]
        p_head.text = head
        p_head.font.size = Pt(15)
        p_head.font.bold = True
        p_head.font.color.rgb = col
        p_head.font.name = "Arial"

        p_body = tf.add_paragraph()
        p_body.text = f"\n{body}"
        p_body.font.size = Pt(12)
        p_body.font.color.rgb = TEXT_MUTED
        p_body.font.name = "Arial"

    # ==================== SLIDE 3: Modular Architecture ====================
    slide3 = prs.slides.add_slide(blank_layout)
    add_header(slide3, "Modular Architecture & High-Cohesion File Structure", "Architecture & Modularity")

    modules_info = [
        ("Database Layer (backend/db/)", "• database.py: Central connection pool and SQLite DDL schema for FACILITIES, ASSETS, MAINTENANCE_RECORDS, ALERTS, ASSET_TELEMETRY.\n• seed_data.py: Realistic seed datasets across 4 facilities, 15 core machinery assets, 360 telemetry points, active tickets, and Kaggle metadata."),
        ("Agent Logic Layer (backend/agents/)", "• maintenance_agent.py: Health condition scoring (ISO 10816), failure probability sigmoid model, RUL estimation, automated work order generator, and downtime reduction metrics.\n• energy_agent.py: Refactored Module 1 energy consumption analytics & recommendations."),
        ("Modular API Routes (backend/routes/)", "• maintenance_routes.py: /api/maintenance/state, /asset-detail, /simulate-fault, /work-order/create, /work-order/status, /alert/acknowledge, /export-csv.\n• energy_routes.py & kaggle_routes.py: Modular handlers for ASHRAE & AI4I CSV ingestion."),
        ("Frontend Subsystems (src/components/maintenance/)", "• MaintenanceDashboardView.tsx: KPIs, Health distribution, live fleet condition table, fault injection lab.\n• AssetDetailModal.tsx: 24h dual-sensor telemetry degradation charts.\n• MaintenanceWorkOrdersView.tsx & MaintenanceAlertsView.tsx: Ticket lifecycle and alerts feed."),
    ]

    for i, (title, text) in enumerate(modules_info):
        col_idx = i % 2
        row_idx = i // 2
        x = Inches(0.8 + col_idx * 5.9)
        y = Inches(1.8 + row_idx * 2.5)
        box = slide3.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, Inches(5.7), Inches(2.3))
        box.fill.solid()
        box.fill.fore_color.rgb = CARD_BG
        box.line.color.rgb = CARD_BORDER
        tf = box.text_frame
        tf.word_wrap = True
        p_t = tf.paragraphs[0]
        p_t.text = title
        p_t.font.size = Pt(13)
        p_t.font.bold = True
        p_t.font.color.rgb = PRIMARY
        p_t.font.name = "Arial"

        p_b = tf.add_paragraph()
        p_b.text = text
        p_b.font.size = Pt(11)
        p_b.font.color.rgb = TEXT_MUTED
        p_b.font.name = "Arial"

    # ==================== SLIDE 4: Health Scoring & ML Formulas ====================
    slide4 = prs.slides.add_slide(blank_layout)
    add_header(slide4, "Equipment Condition Scoring & Remaining Useful Life (RUL) Math", "Algorithms & Analytics")

    f_cards = [
        ("ISO 10816 Vibration Severity Penalty", "Mechanical vibration is the #1 indicator of bearing/shaft damage:\n• < 1.8 mm/s: Excellent condition (Penalty = 0)\n• 1.8 – 4.5 mm/s: Acceptable (Penalty = Δ × 4.5)\n• 4.5 – 7.1 mm/s: Warning (Penalty = 20 + Δ × 9.6)\n• > 7.1 mm/s: Critical Danger (Penalty = 45 + Δ × 12)"),
        ("Thermal Dissipation Penalty", "Thermal stress reflects lubricant breakdown or heat failure:\n• 20°C – 50°C: Nominal baseline (Penalty = 0)\n• 60°C – 75°C: Mild thermal degradation\n• > 75°C: Severe heat dissipation penalty (up to 50 pts)\nReflects AI4I Heat Dissipation Failure (HDF) criteria."),
        ("Multi-Parameter Health Score Formula", "Health Score = max(5.0, min(100.0, 100 - [P_vib + P_temp + P_wear + P_torque]))\nCondition Tiers:\n• 85–100%: Excellent (Green)\n• 70–84%: Good (Blue)\n• 50–69%: Warning (Amber)\n• < 50%: Critical Action Mandated (Red)"),
        ("Remaining Useful Life (RUL) & Failure Probability", "Sigmoid probability of failure within 30 days:\nP(fail) = 1 / (1 + exp(-[(70 - Health)*0.08 + (Vib - 4.5)*0.45 + (Temp - 60)*0.04]))\nRUL Days:\n• Health >= 85: 120 + (Health - 85) * 10 days\n• Health 50–69: 12 + (Health - 50) * 1.4 days\n• Health < 50: Urgent countdown (1–10 days)"),
    ]

    for i, (title, text) in enumerate(f_cards):
        col_idx = i % 2
        row_idx = i // 2
        x = Inches(0.8 + col_idx * 5.9)
        y = Inches(1.8 + row_idx * 2.5)
        box = slide4.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, Inches(5.7), Inches(2.3))
        box.fill.solid()
        box.fill.fore_color.rgb = CARD_BG
        box.line.color.rgb = CARD_BORDER
        tf = box.text_frame
        tf.word_wrap = True
        p_t = tf.paragraphs[0]
        p_t.text = title
        p_t.font.size = Pt(13)
        p_t.font.bold = True
        p_t.font.color.rgb = PRIMARY
        p_t.font.name = "Arial"

        p_b = tf.add_paragraph()
        p_b.text = text
        p_b.font.size = Pt(10.5)
        p_b.font.color.rgb = TEXT_MUTED
        p_b.font.name = "Arial"

    # ==================== SLIDE 5: Kaggle AI4I Dataset Integration ====================
    slide5 = prs.slides.add_slide(blank_layout)
    add_header(slide5, "Kaggle Dataset Integration: AI4I 2020 Predictive Maintenance", "Data Intelligence")

    k_cards = [
        ("AI4I 2020 Benchmark Dataset", "Dataset Origin: Kaggle (stephanmatzka/predictive-maintenance-dataset-ai4i-2020).\nSize: 10,000 synthetic machinery instances reflecting real-world milling & rotational equipment failure modes.\nIngested into SQLite database with full query and mapping support.", PRIMARY),
        ("Integrated Sensor Telemetry Features", "• Air & Process Temperature [K]: Ambient vs machine core heat.\n• Rotational Speed [rpm]: Stator speed and slippage.\n• Torque [Nm]: Shaft strain and friction load.\n• Tool Wear [min]: Mechanical cumulative friction time.\n• Machine Failure Flag: Target ground truth failure indicator.", ACCENT_SKY),
        ("5 Machine Failure Modes Modeled", "1. HDF (Heat Dissipation Failure): Process - Air temp < 8.6K & RPM < 1380.\n2. PWF (Power Failure): Power draw < 3500W or > 9000W.\n3. OSF (Overstrain Failure): Tool wear × Torque exceeds material limit.\n4. TWF (Tool Wear Failure): Tool wear between 200–240 min.\n5. RNF (Random Failure): Uncorrelated background risk.", ACCENT_ROSE),
    ]

    for i, (title, text, col) in enumerate(k_cards):
        x = Inches(0.8 + i * 3.95)
        box = slide5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, Inches(1.8), Inches(3.8), Inches(4.8))
        box.fill.solid()
        box.fill.fore_color.rgb = CARD_BG
        box.line.color.rgb = CARD_BORDER
        tf = box.text_frame
        tf.word_wrap = True
        p_t = tf.paragraphs[0]
        p_t.text = title
        p_t.font.size = Pt(14)
        p_t.font.bold = True
        p_t.font.color.rgb = col
        p_t.font.name = "Arial"

        p_b = tf.add_paragraph()
        p_b.text = f"\n{text}"
        p_b.font.size = Pt(11.5)
        p_b.font.color.rgb = TEXT_MUTED
        p_b.font.name = "Arial"

    # ==================== SLIDE 6: Autonomous Agent Workflow ====================
    slide6 = prs.slides.add_slide(blank_layout)
    add_header(slide6, "Closed-Loop Autonomous Maintenance Agent Workflow", "Agentic Automation")

    steps = [
        ("1. Multi-Sensor Ingest", "Continuous IoT streaming of Vibration RMS, Temperature, RPM, Torque, and Operating Hours into SQLite.", PRIMARY),
        ("2. Health & Risk Inference", "Condition scoring engine evaluates ISO 10816 rules, computes Health Index (0-100%), and forecasts RUL countdown.", ACCENT_SKY),
        ("3. Anomaly Tripping", "If Health < 70% or RUL < 14d or Vibration > 4.5 mm/s: Agent detects condition degradation automatically.", ACCENT_ROSE),
        ("4. Autonomous Dispatch", "Agent creates priority Work Order (WO-xxx), assigns certified specialist, logs estimated cost, and fires notification alert.", ACCENT_EMERALD),
    ]

    for i, (st, desc, c) in enumerate(steps):
        x = Inches(0.8 + i * 2.95)
        box = slide6.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, Inches(2.0), Inches(2.8), Inches(4.2))
        box.fill.solid()
        box.fill.fore_color.rgb = CARD_BG
        box.line.color.rgb = CARD_BORDER
        tf = box.text_frame
        tf.word_wrap = True
        p_t = tf.paragraphs[0]
        p_t.text = st
        p_t.font.size = Pt(13)
        p_t.font.bold = True
        p_t.font.color.rgb = c
        p_t.font.name = "Arial"

        p_b = tf.add_paragraph()
        p_b.text = f"\n{desc}"
        p_b.font.size = Pt(11)
        p_b.font.color.rgb = TEXT_MUTED
        p_b.font.name = "Arial"

    # ==================== SLIDE 7: Monitored Asset Fleet & Condition ====================
    slide7 = prs.slides.add_slide(blank_layout)
    add_header(slide7, "Enterprise Fleet Monitoring & Condition Tiers", "Fleet Inventory")

    # Table of assets
    table_shape = slide7.shapes.add_table(6, 6, Inches(0.8), Inches(1.8), Inches(11.7), Inches(4.8))
    table = table_shape.table

    headers = ["Asset ID", "Equipment Name", "Asset Type", "Health Score", "Vibration", "Status & RUL"]
    for col_idx, h in enumerate(headers):
        cell = table.cell(0, col_idx)
        cell.text = h
        cell.fill.solid()
        cell.fill.fore_color.rgb = DARK_BG
        for p in cell.text_frame.paragraphs:
            p.font.bold = True
            p.font.size = Pt(11)
            p.font.color.rgb = TEXT_LIGHT

    sample_assets = [
        ("AST-01-CHILLER-A", "York Centrifugal Chiller 500-Ton", "Centrifugal Chiller", "68.4%", "4.82 mm/s", "Warning (RUL 24.5d)"),
        ("AST-01-AHU-04", "Trane Primary Floor 4 VAV AHU", "Air Handling Unit", "93.8%", "1.15 mm/s", "Operational (RUL 185d)"),
        ("AST-01-PUMP-02", "Grundfos Condenser Circulation Pump 2", "Circulation Pump", "58.2%", "5.75 mm/s", "Warning (RUL 14.0d)"),
        ("AST-01-ELEV-03", "Otis ReGen Express Passenger Motor 3", "Traction Motor", "41.5%", "7.45 mm/s", "Critical (RUL 4.8d)"),
        ("AST-01-GEN-01", "Cummins 1250kVA Emergency Generator", "Backup Generator", "91.0%", "1.40 mm/s", "Operational (RUL 310d)"),
    ]

    for row_idx, row in enumerate(sample_assets):
        for col_idx, val in enumerate(row):
            cell = table.cell(row_idx + 1, col_idx)
            cell.text = val
            cell.fill.solid()
            cell.fill.fore_color.rgb = CARD_BG if row_idx % 2 == 0 else RGBColor(241, 245, 249)
            for p in cell.text_frame.paragraphs:
                p.font.size = Pt(10)
                p.font.color.rgb = TEXT_MAIN

    # ==================== SLIDE 8: Interactive Fault Simulation Lab ====================
    slide8 = prs.slides.add_slide(blank_layout)
    add_header(slide8, "Interactive Operator Console & Fault Simulation Lab", "Operator Console")

    sim_features = [
        ("Real-Time Fault Injection", "Operators can inject real industrial failure modes via the UI:\n• Bearing Spalling: Vibration spikes to 7.65 mm/s\n• Thermal Overheat (HDF): Core temperature exceeds 84°C\n• Impeller Imbalance: Aerodynamic cavitation signature\n• Restore Nominal: Returns equipment to healthy baseline.", PRIMARY),
        ("Instantaneous Autonomous Agent Response", "When a fault is injected:\n1. Health score is instantly recalculated in Python.\n2. RUL drops to critical threshold (< 5 days).\n3. Autonomous Work Order (WO-xxx) is logged in SQLite.\n4. Critical Alert (ALT-xxx) is broadcasted to operators.", ACCENT_SKY),
        ("Work Order Tracking & Resolution", "Full ticket lifecycle management:\n• Open → Scheduled → In Progress → Completed.\n• Marking a work order 'Completed' automatically executes overhaul logic in the database, restoring the asset to 94% health and resetting vibration to 1.35 mm/s.", ACCENT_EMERALD),
    ]

    for i, (title, text, col) in enumerate(sim_features):
        x = Inches(0.8 + i * 3.95)
        box = slide8.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, Inches(1.8), Inches(3.8), Inches(4.8))
        box.fill.solid()
        box.fill.fore_color.rgb = CARD_BG
        box.line.color.rgb = CARD_BORDER
        tf = box.text_frame
        tf.word_wrap = True
        p_t = tf.paragraphs[0]
        p_t.text = title
        p_t.font.size = Pt(14)
        p_t.font.bold = True
        p_t.font.color.rgb = col
        p_t.font.name = "Arial"

        p_b = tf.add_paragraph()
        p_b.text = f"\n{text}"
        p_b.font.size = Pt(11.5)
        p_b.font.color.rgb = TEXT_MUTED
        p_b.font.name = "Arial"

    # ==================== SLIDE 9: Business ROI & Downtime Reduction ====================
    slide9 = prs.slides.add_slide(blank_layout)
    add_header(slide9, "Operational Impact & Downtime Reduction ROI", "Business Value")

    kpis_roi = [
        ("34%–42%", "Fleet Downtime Reduction", "Replacing unexpected catastrophic breakdowns (36-72 hrs downtime) with scheduled 2-4 hr proactive servicing.", ACCENT_EMERALD),
        ("$85,000+", "Avoided Repair Costs per Outage", "Preventative overhaul ($1,500 - $4,000) prevents catastrophic secondary shaft/impeller destruction.", PRIMARY),
        ("100%", "Telemetry Visibility", "Continuous ISO 10816 vibration and temperature monitoring replacing infrequent manual rounds.", ACCENT_SKY),
        ("14+ Days", "Early Warning Horizon", "Predictive RUL models give technicians 2-3 weeks advance notice before mechanical seizure.", ACCENT_ROSE),
    ]

    for i, (stat, label, desc, col) in enumerate(kpis_roi):
        x = Inches(0.8 + i * 2.95)
        box = slide9.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, Inches(2.0), Inches(2.8), Inches(4.2))
        box.fill.solid()
        box.fill.fore_color.rgb = CARD_BG
        box.line.color.rgb = CARD_BORDER
        tf = box.text_frame
        tf.word_wrap = True
        p_stat = tf.paragraphs[0]
        p_stat.text = stat
        p_stat.font.size = Pt(28)
        p_stat.font.bold = True
        p_stat.font.color.rgb = col
        p_stat.font.name = "Arial"

        p_lbl = tf.add_paragraph()
        p_lbl.text = label
        p_lbl.font.size = Pt(12)
        p_lbl.font.bold = True
        p_lbl.font.color.rgb = TEXT_MAIN
        p_lbl.font.name = "Arial"

        p_desc = tf.add_paragraph()
        p_desc.text = f"\n{desc}"
        p_desc.font.size = Pt(11)
        p_desc.font.color.rgb = TEXT_MUTED
        p_desc.font.name = "Arial"

    # ==================== SLIDE 10: Conclusion & Milestone 3 Preview ====================
    slide10 = prs.slides.add_slide(blank_layout)
    bg10 = slide10.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(7.5))
    bg10.fill.solid()
    bg10.fill.fore_color.rgb = DARK_BG
    bg10.line.fill.background()

    tbox10 = slide10.shapes.add_textbox(Inches(1.0), Inches(1.0), Inches(11.3), Inches(5.5))
    tf10 = tbox10.text_frame
    tf10.word_wrap = True

    p_c0 = tf10.paragraphs[0]
    p_c0.text = "MILESTONE 2 SUMMARY & ROADMAP"
    p_c0.font.size = Pt(13)
    p_c0.font.bold = True
    p_c0.font.color.rgb = ACCENT_SKY
    p_c0.font.name = "Arial"

    p_c1 = tf10.add_paragraph()
    p_c1.text = "Milestone 2 Predictive Maintenance System Delivered"
    p_c1.font.size = Pt(26)
    p_c1.font.bold = True
    p_c1.font.color.rgb = RGBColor(255, 255, 255)
    p_c1.font.name = "Arial"

    summary_text = (
        "\n✓ Autonomous Maintenance Agent fully implemented with ISO 10816 vibration scoring & RUL prediction.\n"
        "✓ Clean modular file structure (backend/db/, backend/agents/, backend/routes/, src/components/maintenance/).\n"
        "✓ Ingested Kaggle AI4I 2020 Predictive Maintenance Dataset with HDF, PWF, OSF, TWF failure modes.\n"
        "✓ Closed-loop autonomous work order dispatch, condition alerts, and fault injection simulation lab.\n"
        "✓ Production-ready TypeScript React UI with 100% build verification and dark/light mode.\n\n"
        "Upcoming Roadmap:\n"
        "• Milestone 3 (Weeks 5–6): Occupancy & Security Intelligence (Room occupancy heatmaps, space optimization, CCTV event monitoring).\n"
        "• Milestone 4 (Weeks 7–8): Cost Optimization Agent & Enterprise Production Deployment."
    )

    p_c2 = tf10.add_paragraph()
    p_c2.text = summary_text
    p_c2.font.size = Pt(13)
    p_c2.font.color.rgb = RGBColor(203, 213, 225)
    p_c2.font.name = "Arial"

    prs.save(output_path)
    print(f"Presentation saved successfully to: {output_path}")

if __name__ == "__main__":
    out_file = os.path.join(os.path.dirname(os.path.abspath(__file__)), "Module_2_Predictive_Maintenance_System.pptx")
    create_deck(out_file)
