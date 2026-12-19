# 採用 Apache Airflow (EP13 教材)
FROM apache/airflow:2.10.4-python3.11

USER root

# 安裝基本系統工具
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
       build-essential \
       default-libmysqlclient-dev \
       git \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

USER airflow

# 複製專案依賴描述並安裝套件
COPY pyproject.toml /opt/airflow/pyproject.toml

RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir . \
    && pip install --no-cache-dir requests pymysql python-dotenv

# 複製 crawler 程式碼到容器內
COPY --chown=airflow:root crawler /opt/airflow/crawler

ENV PYTHONPATH="/opt/airflow:${PYTHONPATH}"
