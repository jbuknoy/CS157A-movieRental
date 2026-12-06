from django.apps import AppConfig


class DatabaseConfig(AppConfig):
    # Add "database" to INSTALLED_APPS in settings.py so Django finds the
    # init_db management command.
    name = "database"
