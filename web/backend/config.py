import os
from pathlib import Path
from dotenv import load_dotenv

# 專案根目錄（本機為 web/backend/config.py -> 上兩層；容器內 /app/config.py 則退回 /）
_parents = Path(__file__).resolve().parents
PROJECT_ROOT = _parents[2] if len(_parents) > 2 else _parents[-1]
ROOT_ENV_PATH = PROJECT_ROOT / ".env"

if ROOT_ENV_PATH.exists():
    # 不覆蓋系統既有環境變數，方便容器或 CI 注入設定
    load_dotenv(dotenv_path=ROOT_ENV_PATH, override=False)
else:
    load_dotenv(override=False)

DB_HOST = os.getenv("DB_HOST", "127.0.0.1")
DB_PORT = int(os.getenv("DB_PORT", "3306"))
DB_USER = os.getenv("DB_USER", "root")
DB_PASSWORD = os.getenv("DB_PASSWORD", "1234")
DB_NAME = os.getenv("DB_NAME", "opentix_db")

DB_CONFIG = {
    "host": DB_HOST,
    "port": DB_PORT,
    "user": DB_USER,
    "password": DB_PASSWORD,
    "database": DB_NAME,
    "charset": "utf8mb4",
}
