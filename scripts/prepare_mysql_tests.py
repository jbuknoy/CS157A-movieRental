"""Grant the local app user access to its isolated test DB via the Compose container."""
import subprocess
from pathlib import Path
from dotenv import dotenv_values

root = Path(__file__).resolve().parent.parent
config = dotenv_values(root / ".env")
database = config.get("MYSQL_DATABASE", "movie_rental")
user = config.get("MYSQL_USER", "movie_app")
if not all(value.replace("_", "").isalnum() for value in (database, user)):
    raise SystemExit("Database and user names must contain only letters, digits and underscores.")
sql = f"GRANT ALL PRIVILEGES ON `test_{database}`.* TO '{user}'@'%';"
subprocess.run(["docker", "compose", "exec", "-T", "db", "sh", "-c",
                'exec mysql -uroot -p"$MYSQL_ROOT_PASSWORD"', "--"], input=sql, text=True, cwd=root, check=True)
