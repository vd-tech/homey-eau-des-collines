# Eau des Collines for Homey Pro

Independent community project by VDTech. This early developer preview imports daily readings and invoice totals locally. An optional [Linux companion](companion/README.md) can automate imports on a Homey Self-Hosted Server. The Homey app has no affiliation with Eau des Collines and does not sign in to the utility, collect credentials, poll the portal or make payments. No Homey App Store release yet.

## Try it

Use a development Homey Pro with firmware 12 or later and the [Homey CLI](https://apps.developer.homey.app/the-basics/getting-started). From a clean checkout, run `homey login`, select your Homey with `homey select`, then run `homey app run` for temporary testing or `homey app install` for a development installation. A GitHub ZIP is source code and needs the CLI.

1. Add **Eau des Collines → Water meter**. Add a separate device for each meter.
2. In [Mon espace](https://monespace.eaudescollines.fr/#/conso), choose **Ma consommation → Afficher les données**. Keep the units in m³. Copy a single **Réel** row without column headings.
3. Paste it into the device’s advanced setting **Reading row or JSON** and save. For example, try this fictional record on a test device.

```text
29 février 2024 12,345 0,123 m3 Réel
```

The device shows 12.345 m³ total, 123 litres used on the reading date and the date itself. Readings may arrive up to 72 hours late. Homey records updates at import time. Do not rely on these readings for emergency leak detection.

For billing, supply the same reading with an optional invoice total in euros. A monthly payment and an invoice are different amounts.

```json
{"date":"2024-02-29","meter":12.345,"litres":123,"invoice":29.99}
```

The **Import a water reading** Then card accepts either format from a trusted Flow. Omitted invoice amounts keep the last imported value. Earlier dates and falling index values are rejected. Pair a fresh device after a meter replacement. Check values before saving, especially the date and index. Homey retains the settings text and may record capability history. Never paste an account page, contract number or credentials.

## En français

Ajoutez le **Compteur d’eau** dans Homey Pro. Dans **Ma consommation**, cliquez sur **Afficher les données** et copiez une seule ligne réelle en m³. Collez-la dans les paramètres avancés du compteur puis enregistrez. Pour ajouter le montant TTC de la dernière facture, utilisez le JSON ci-dessus. La carte **Importer un relevé** accepte les deux formats. L’import est manuel ou déclenché par un Flow. Le module Linux facultatif permet une synchronisation quotidienne sur Homey Self-Hosted Server.

## Development

See [Contributing](CONTRIBUTING.md), [Security](SECURITY.md) and [Releases](RELEASING.md). MIT licensed. Future automatic retrieval needs an authorized integration method and a tested way to revoke access. Do not distribute the portal’s application keys.
