FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1
ENV POETRY_HOME="/opt/poetry"
ENV PATH="$POETRY_HOME/bin:$PATH"

RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    build-essential \
    libpq-dev \
    git \
 && apt-get clean \
 && rm -rf /var/lib/apt/lists/*

RUN curl -sSL https://install.python-poetry.org | python3 -

WORKDIR /be

COPY pyproject.toml poetry.lock* /be/

RUN poetry install --no-interaction --no-ansi --no-dev

COPY . /be/

RUN python manage.py migrate
RUN python manage.py collectstatic --noinput

EXPOSE 8000
