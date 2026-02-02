# The BadPro System Project

## Prepare environment

### Requirements

- python >= 3.12

### Create a virtual environment

```bash
pyenv virtualenv 3.12.3 bad_pro
eval $(poetry env activate)             # bash/zsh/csh
eval (poetry env activate)              # fish
Invoke-Expression (poetry env activate) # windows powershell

# or

python -m venv venv
venv/Scripts/activate                   # windows powershell
source venv/bin/activate                # linux
```

### Install poetry

- poetry is used for easily managing dependency packages

```bash
pip install poetry
```

### Install dependency packages

```bash
poetry install
```

### Create Database

If using sqlite, you can pass this step.
This guide intends to help create `PostgreSQL` db

```sql
DROP DATABASE IF EXISTS badpro_system;

CREATE DATABASE badpro_system;

CREATE USER badpro_system WITH PASSWORD 'abcd1234';
CREATE DATABASE badpro_system WITH OWNER badpro_system;
```

### Create environment file

``` bash
cp .env.tpl .env

# And update the environment variables as needed
```

### Run migrate to init database for the app

```bash
python manage.py migrate
```

### Create superuser

```bash
python manage.py createsuperuser
```

### Install pre-commit

```bash
# cd <TO REPO's root directory>
pre-commit install
```

### Run mypy for checking type annotations

```bash
mypy --ignore-missing-imports
```

### Install Redis

```bash
# Using Docker
docker run -d --name redis -p 6379:6379 redis:7-alpine

# For Ubuntu
## Install redis
sudo apt-get install redis-server
## Start service
sudo service redis-server

# For Mac
## Install redis
brew install redis
## Start service
brew services start redis
```

### Install Qdrant

```bash
# Using Docker
docker run -d --name qdrant -p 6333:6333 qdrant/qdrant
```

Then navigate to http://localhost:6333/dashboard to visualize

## Run celery

```bash
celery -A bad_pro.celery_tasks worker -l info -Q default
celery -A bad_pro.celery_tasks beat -l info
```

## Run flower to easily manage celery in browsers

```bash
# Run flower to manage celery
celery -A bad_pro.celery_tasks flower
```

Then navigate to http://localhost:5555/ to visualize

### Run project

- Using python local

```bash
python manage.py runserver
```

- Using Docker: If you use Docker then you don't need to do the `Setup environment` above.

```bash
docker-compose up -d
```
