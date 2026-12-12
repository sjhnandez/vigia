# Domain glossary

Payments terms as Vigía uses them. Every simulator assumption needs a source here ([ADR 0002](adr/0002-operator-and-domain.md)). Sources are added in M1, when the simulator's parameters are set.

## Parties

- **Issuer**: the cardholder's bank. It approves or declines each authorization. Vigía's eight issuers are fictional.
- **Acquirer**: the merchant's bank, which sends authorizations into the network.
- **Card network**: the scheme that routes authorizations between acquirers and issuers. Vigía's operator is an operations team at a fictional network or processor.
- **ACS (Access Control Server)**: the issuer-side service that runs 3-D Secure authentication.

## Measures

- **Authorization**: a request to approve a card payment. Vigía counts authorizations per issuer, minute, channel, 3DS outcome and response code.
- **Approval rate**: approved authorizations divided by all authorizations in a window.
- **Decline rate**: declined authorizations divided by all authorizations. A decline code's **share** is its count divided by all declines.
- **Challenge rate** and **challenge failure rate**: for e-commerce, the share of 3DS authentications that were challenged, and the share of challenges that failed.

## Channels

- **Card-present**: the card is at a terminal.
- **E-commerce** (card-not-present): online payments, where 3-D Secure applies.

## 3-D Secure outcomes (e-commerce only)

- **Frictionless**: authenticated on risk data alone, without asking the cardholder.
- **Challenge passed** / **challenge failed**: the cardholder was asked for a step-up (for example a one-time code) and passed or failed it.
- **Not attempted**: the merchant didn't attempt 3DS.

## ISO 8583 response codes in the simulator

| Code | Meaning                                 |
| ---- | --------------------------------------- |
| 00   | Approved                                |
| 05   | Do not honor                            |
| 13   | Invalid amount                          |
| 14   | Invalid card number                     |
| 51   | Insufficient funds                      |
| 54   | Expired card                            |
| 57   | Transaction not permitted to cardholder |
| 59   | Suspected fraud                         |
| 61   | Exceeds withdrawal amount limit         |
| 91   | Issuer or switch inoperative            |
| 96   | System malfunction                      |

## Transaction fields

- **BIN**: the first digits of a card number, which identify the issuer and card range.
- **MCC (merchant category code)**: a four-digit code for the merchant's line of business.
