![Build and deploy basta-frontend](https://github.com/navikt/basta-frontend/workflows/Build%20and%20deploy%20basta-frontend/badge.svg)

# Basta frontend

Basta er en selvbetjent bestillingsportal for bestilling og opprettelse av ting som virtuell maskiner, databaser, køer, brukere osv.
Dette er frontend til basta som kaller Basta APIet internt.

## Utvikling lokalt

Kjør

```console
pnpm install
pnpm api
pnpm frontend
```

### Offline modus

Basta frontend krever innlogging via Azure AD. For utvikling lokalt er det ofte ikke ønskelig med en slik integrasjon.
Det finnes en offline modus som mocker ut Azure AD.
For offline modus kjør:

```console
pnpm mockend
pnpm offline
```

Kjør kommandoene i hver sin terminal og åpne http://localhost:1234/.
Parcel videresender `/user`, `/rest` og `/oauth2` til offline-serveren på port 8080.
Port 8080 må være ledig før `pnpm offline` startes. Start Parcel på nytt hvis proxy-oppsettet endres.
Offline-serveren returnerer en mock-bruker uten Azure-innlogging.

Api gir det et mock api som simulerer basta backend

## Brukerdata

Amplitude analytics for sidevisninger:
https://analytics.amplitude.com/nav/chart/ptayvzg?source=space

## Henvendelser

Spørsmål knyttet til koden eller prosjektet kan rettes til Team Aura.

For eksterne kontakt en av følgende:

- Frode Sundby (frode.sundby@nav.no)
- Sten Røkke (sten.ivar.rokke@nav.no)

For NAV-ansatte kan henvendelser sendes via slack i kanalen #aura
