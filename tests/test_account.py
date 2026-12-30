"""Tests for the accounts (web/account.js): this repo is public, so no secret key may ever be in it."""
import re
import subprocess

# Supabase's secret key, its older service_role key (a long token starting with eyJ), and Google's client secret
SECRETS = re.compile(r"sb_secret_[A-Za-z0-9]{8,}|eyJ[\w-]{20,}\.eyJ[\w-]{20,}\.[\w-]+|GOCSPX-[\w-]{10,}")


def test_no_secret_keys_in_the_repo():
    # every file git has or would add, without the ignored ones
    names = subprocess.run(["git", "ls-files", "-co", "--exclude-standard"], capture_output=True, text=True, check=True)
    for name in names.stdout.splitlines():
        if not name.endswith((".js", ".py", ".html", ".sql", ".md", ".yml", ".json", ".txt", ".toml", ".env")):
            continue
        try:
            with open(name, encoding="utf-8") as f:
                found = SECRETS.search(f.read())
        except FileNotFoundError:
            continue   # deleted, but not committed yet
        assert not found, f"{name} has a secret key in it! Take it out and make a new one"
