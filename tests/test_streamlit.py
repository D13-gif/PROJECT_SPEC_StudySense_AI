from streamlit.testing.v1 import AppTest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def test_main_app_runs():
    app = AppTest.from_file(ROOT / "app.py")
    app.run(timeout=30)
    assert not app.exception


def test_dashboard_runs():
    app = AppTest.from_file(ROOT / "pages" / "1_Dashboard.py")
    app.run(timeout=30)
    assert not app.exception


def test_prediction_page_runs():
    app = AppTest.from_file(ROOT / "pages" / "2_Prediction.py")
    app.run(timeout=30)
    assert not app.exception


def test_prediction_submit_displays_result():
    app = AppTest.from_file(ROOT / "pages" / "2_Prediction.py").run(timeout=30)
    app.button[0].click().run(timeout=30)
    assert not app.exception
    assert any(metric.label == "Estimasi skor produktivitas" for metric in app.metric)


def test_prediction_reset_restores_defaults():
    app = AppTest.from_file(ROOT / "pages" / "2_Prediction.py").run(timeout=30)
    default_value = app.number_input[0].value
    app.number_input[0].set_value(default_value + 1).run(timeout=30)
    app.button[1].click().run(timeout=30)
    assert app.number_input[0].value == default_value


def test_dataset_explorer_runs():
    app = AppTest.from_file(ROOT / "pages" / "3_Dataset_Explorer.py")
    app.run(timeout=30)
    assert not app.exception


def test_model_evaluation_runs():
    app = AppTest.from_file(ROOT / "pages" / "4_Model_Evaluation.py")
    app.run(timeout=30)
    assert not app.exception


def test_history_runs():
    app = AppTest.from_file(ROOT / "pages" / "5_Prediction_History.py")
    app.run(timeout=30)
    assert not app.exception
