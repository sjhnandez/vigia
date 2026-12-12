# 0002. Operator: an ops team at a card network watching eight fictional issuers

- Status: Accepted
- Date: 2026-12-11
- Deciders: Sebastian Hernandez P.
- Source: plan sections 3, 4.1 and 5.3

## Context

A monitoring demo needs a believable operator and data with the shape of real payments operations. Sebastian has worked in this domain. At a card network or processor, the signals an operations team watches are issuer-level: approval rates, ISO 8583 decline codes and 3-D Secure outcomes.

## Decision

The persona is an on-call payments operations analyst at a fictional card network or processor. The team monitors authorization approval rates for eight fictional Latin American issuer banks in six countries:

| Country | Issuers                      |
| ------- | ---------------------------- |
| CO      | Banco Ceiba, Banco Frailejón |
| MX      | Banco Nopal                  |
| BR      | Banco Ipê                    |
| PE      | Banco Vicuña                 |
| CL      | Banco Araucaria              |
| AR      | Banco Ombú                   |
| EC      | Banco Guayacán               |

Each issuer has a local currency, a fixed UTC offset, a card brand mix, a channel mix, baseline approval rates by channel and a decline-code mix. Traffic is split by channel (card-present, e-commerce), 3DS outcome (e-commerce only: frictionless, challenge passed, challenge failed, not attempted) and response code (00, plus 05, 13, 14, 51, 54, 57, 59, 61, 91 and 96).

## Consequences

- The analyst's tools, the incident catalog and the eval scenarios all follow from these dimensions.
- The names are placeholders. Each is checked against real banks before launch (launch checklist), and no real issuer, network or employer branding appears anywhere.
- Every simulator assumption needs a source in the [glossary](../glossary.md), because realism is part of the pitch.
