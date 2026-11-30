from pathlib import Path

import streamlit as st


def inject_styles():
    st.markdown(
        """
        <style>
        :root {
            --ss-bg: #f5f7fb;
            --ss-surface: #ffffff;
            --ss-surface-2: #f8fafc;
            --ss-border: #e2e8f0;
            --ss-text: #0f172a;
            --ss-muted: #64748b;
            --ss-primary: #2563eb;
            --ss-primary-dark: #1d4ed8;
            --ss-navy: #0f172a;
            --ss-navy-2: #1e293b;
            --ss-success: #16a34a;
            --ss-warning: #d97706;
            --ss-danger: #dc2626;
            --ss-radius: 16px;
            --ss-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);
        }
        .stApp {
            background: var(--ss-bg);
            color: var(--ss-text);
        }
        .block-container {
            max-width: 1360px;
            padding-top: 1.5rem;
            padding-bottom: 3rem;
        }
        [data-testid="stSidebar"] {
            background: linear-gradient(180deg, var(--ss-navy) 0%, var(--ss-navy-2) 100%);
            border-right: 1px solid rgba(255, 255, 255, 0.08);
        }
        [data-testid="stSidebar"] * {
            color: #f8fafc;
        }
        [data-testid="stSidebar"] .stCaption {
            color: #cbd5e1;
        }
        [data-testid="stSidebarNav"] a {
            border-radius: 10px;
            margin: 2px 0;
        }
        [data-testid="stSidebarNav"] a:hover {
            background: rgba(37, 99, 235, 0.22);
        }
        h1, h2, h3 {
            color: var(--ss-text);
            letter-spacing: -0.02em;
        }
        .ss-hero {
            background: linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%);
            border: 1px solid var(--ss-border);
            border-radius: var(--ss-radius);
            padding: 1.5rem 1.75rem;
            box-shadow: var(--ss-shadow);
            margin-bottom: 1.25rem;
        }
        .ss-hero h1 {
            margin: 0 0 .35rem;
            font-size: 2rem;
        }
        .ss-hero p {
            margin: 0;
            color: var(--ss-muted);
            font-size: 1rem;
        }
        .ss-kpi {
            background: var(--ss-surface);
            border: 1px solid var(--ss-border);
            border-radius: var(--ss-radius);
            padding: 1rem 1.15rem;
            box-shadow: var(--ss-shadow);
            min-height: 96px;
        }
        .ss-kpi .label {
            color: var(--ss-muted);
            font-size: .82rem;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: .04em;
        }
        .ss-kpi .value {
            color: var(--ss-text);
            font-size: 1.75rem;
            font-weight: 700;
            line-height: 1.1;
            margin-top: .35rem;
        }
        .ss-kpi .hint {
            color: var(--ss-muted);
            font-size: .8rem;
            margin-top: .35rem;
        }
        [data-testid="stMetric"] {
            background: var(--ss-surface);
            border: 1px solid var(--ss-border);
            border-radius: var(--ss-radius);
            padding: 1rem 1.1rem;
            box-shadow: var(--ss-shadow);
        }
        [data-testid="stMetricLabel"] {
            color: var(--ss-muted);
            font-weight: 600;
        }
        [data-testid="stMetricValue"] {
            color: var(--ss-text);
            font-weight: 700;
        }
        .ss-card {
            background: var(--ss-surface);
            border: 1px solid var(--ss-border);
            border-radius: var(--ss-radius);
            padding: 1.25rem;
            box-shadow: var(--ss-shadow);
        }
        .ss-section {
            margin: 1.5rem 0 .75rem;
            font-size: 1.15rem;
            font-weight: 700;
        }
        .ss-badge {
            display: inline-block;
            padding: .25rem .65rem;
            border-radius: 999px;
            background: #eff6ff;
            color: var(--ss-primary-dark);
            font-size: .8rem;
            font-weight: 600;
        }
        .ss-note {
            border-left: 4px solid var(--ss-primary);
            background: #eff6ff;
            border-radius: 10px;
            padding: .85rem 1rem;
            color: #1e3a8a;
        }
        .ss-warning {
            border-left: 4px solid var(--ss-warning);
            background: #fffbeb;
            border-radius: 10px;
            padding: .85rem 1rem;
            color: #92400e;
        }
        .ss-table [data-testid="stDataFrame"] {
            border: 1px solid var(--ss-border);
            border-radius: 12px;
            overflow: hidden;
        }
        @media (max-width: 900px) {
            .block-container {
                padding-left: 1rem;
                padding-right: 1rem;
            }
            [data-testid="stMetric"] {
                min-height: 88px;
            }
            .ss-hero h1 {
                font-size: 1.55rem;
            }
        }
        @media (max-width: 640px) {
            .block-container {
                padding-top: 1rem;
            }
            .ss-kpi .value {
                font-size: 1.45rem;
            }
            [data-testid="stDataFrame"] {
                font-size: .85rem;
            }
        }
        </style>
        """,
        unsafe_allow_html=True,
    )
    st.sidebar.markdown("### STUDYSENSE AI")
    st.sidebar.caption("Student Productivity Analytics")


def kpi(label, value, hint=""):
    st.markdown(
        f"""
        <div class="ss-kpi">
            <div class="label">{label}</div>
            <div class="value">{value}</div>
            <div class="hint">{hint}</div>
        </div>
        """,
        unsafe_allow_html=True,
    )
