# Optional daily synchronization for Homey Self-Hosted Server

This experimental companion runs separately on the same Linux host as Homey. It opens a temporary Chrome session, signs in through the public customer interface, reads the first real row in the current consumption table and the most recent visible invoice, and sends a JSON tag to Homey over loopback. No portal application key or Homey administrator token is required. The release ZIP contains only the Homey app. Use a reviewed source checkout for the companion.

## Scope

Use only with your own single-contract account, a French daily table in m³, password login and local Homey HTTP port 4859. Check provider terms before enabling. MFA, CAPTCHA, page changes, missing readings at the start of a month and account selection can prevent updates. This captures the latest visible day, without backfilling gaps. Only invoices with two dates and a FACTURE label are recognized. An absent amount leaves the previous invoice in place. Payments and balances are separate. A failed sign-in stops the job, with the next attempt on the next scheduled day.

## Setup

Use current Google Chrome with its sandbox enabled, Node 24, npm, systemd user services and user-scoped systemd-creds. In a trusted checkout run the following in Bash as a non-root account. Use a new directory for the first install. Keep a maintained Node executable at the symlink target.

```bash
umask 077
d="$HOME/.local/share/edc-sync"
mkdir -p "$d/lib" "$HOME/.config/systemd/user"
cp -R companion "$d/"
cp lib/reading.js "$d/lib/"
ln -s "$(command -v node)" "$d/node"
npm ci --ignore-scripts --prefix "$d/companion"
for key in email password event; do
  read -rsp "$key: " value
  printf '\n'
  printf %s "$value" | systemd-creds encrypt --user --name="$key" - "$d/$key.cred"
  unset value
done
"$d/node" "$d/companion/sync.js" --check
```

For event, create a unique random 48-character hex string in a password manager. In Homey create a Flow with Logic’s webhook trigger using that event name. Select the paired meter’s **Import a water reading** action and insert the trigger’s **Tag** token as the entire argument. Treat the event name as private. People with Flow access can see it. The check command prints your personal readings on the terminal. Do not share that output.

```bash
cp companion/edc-sync.{service,timer} "$HOME/.config/systemd/user/"
systemctl --user daemon-reload
systemctl --user start edc-sync.service
```

Compare all four device values with the portal. A webhook HTTP success alone does not confirm the Flow completed. Then run `systemctl --user enable --now edc-sync.timer`. It runs between 09:00 and 09:05 Paris time with catch-up after downtime. Ensure the user manager runs after logout. Inspect status with `systemctl --user list-timers edc-sync.timer` and `journalctl --user -u edc-sync.service`.

Credentials are encrypted at rest but programs running as this Linux user can decrypt them. Protect that account and the Flow. Disable the timer with `systemctl --user disable --now edc-sync.timer` and stop the service before rotating credentials or uninstalling. Remove the Flow, encrypted files and installed service files when no longer needed.
