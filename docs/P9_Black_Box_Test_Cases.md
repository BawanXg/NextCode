# P9 – Black-Box Test Cases

## FreshTrack – Food Inventory and Expiry Tracking System

### 1. Introduction

Black-box testing checks whether the system produces the expected results when different inputs are provided, without examining the internal code.

The following test cases cover five high-priority user stories from FreshTrack.

### 2. Test Cases

#### US-01: Add Food Products

| Test ID | Input                                              | Expected Result               |
| ------- | -------------------------------------------------- | ----------------------------- |
| BB-01   | Enter valid product name, quantity and expiry date | Product is saved successfully |
| BB-02   | Leave product name empty                           | Error message is displayed    |
| BB-03   | Leave quantity empty                               | Product is not saved          |
| BB-04   | Leave expiry date empty                            | Error message is displayed    |
| BB-05   | Enter an invalid expiry date                       | Product is not saved          |

#### US-02: View Food Inventory

| Test ID | Input                                     | Expected Result                       |
| ------- | ----------------------------------------- | ------------------------------------- |
| BB-06   | Open inventory containing products        | Products are displayed                |
| BB-07   | Open an empty inventory                   | Empty-inventory message is displayed  |
| BB-08   | Inventory contains multiple products      | All registered products are displayed |
| BB-09   | Inventory contains different quantities   | Correct quantities are displayed      |
| BB-10   | Inventory contains different expiry dates | Correct expiry dates are displayed    |

#### US-03: Track Expiry Dates

| Test ID | Input                            | Expected Result                   |
| ------- | -------------------------------- | --------------------------------- |
| BB-11   | Product has a valid expiry date  | Correct expiry date is displayed  |
| BB-12   | Product has no expiry date       | System requests the missing date  |
| BB-13   | Product has an invalid date      | System rejects the date           |
| BB-14   | Product has a date in the future | Correct future date is displayed  |
| BB-15   | Product has an expired date      | Correct expired date is displayed |

#### US-04: Expiry Notifications

| Test ID | Input                     | Expected Result                                           |
| ------- | ------------------------- | --------------------------------------------------------- |
| BB-16   | Product expired yesterday | Expired notification is displayed                         |
| BB-17   | Product expires today     | Expiry notification is displayed                          |
| BB-18   | Product expires in 1 day  | Approaching-expiry notification is displayed              |
| BB-19   | Product expires in 3 days | Approaching-expiry notification is displayed              |
| BB-20   | Product expires in 4 days | Not classified as approaching expiry under the 3-day rule |

#### US-05: Identify Expired Products

| Test ID | Input                                  | Expected Result                          |
| ------- | -------------------------------------- | ---------------------------------------- |
| BB-21   | Product expired yesterday              | Product appears in expired-products list |
| BB-22   | Product expires today                  | Product is not classified as expired     |
| BB-23   | Product expires tomorrow               | Product is not included                  |
| BB-24   | Product expires in the future          | Product is not included                  |
| BB-25   | Inventory contains no expired products | No expired products are listed           |

### 3. Testing Summary

A total of 25 black-box test cases have been designed across five high-priority user stories.

The tests cover valid inputs, invalid inputs, missing information, and date boundaries.

Actual test execution and pass/fail results will be recorded separately.

## 3. Equivalence Partitioning

Equivalence Partitioning divides input data into groups that should behave in the same way.

Examples used in FreshTrack:

- Valid product name: a product name is entered.
- Invalid product name: the product name is empty.
- Valid quantity: zero or a positive number is entered.
- Invalid quantity: a negative number is entered.
- Valid expiry date: a real date in the correct format is entered.
- Invalid expiry date: an empty or impossible date is entered.

Instead of testing every possible value, we test representative values from each group.

## 4. Boundary Value Analysis

Boundary Value Analysis tests values at the edges of allowed ranges.

Examples used in FreshTrack:

**Quantity boundaries:**
- -1: Invalid quantity because negative numbers are not allowed.
- 0: Valid quantity because it means the product is out of stock.
- 1: Valid quantity because it is the smallest positive quantity.

**Expiry date boundaries:**
- Expiry yesterday: already expired.
- Expiry today: 0 days remaining.
- Expiry tomorrow: 1 day remaining.
- Expiry in 3 days: the last day of the warning period.
- Expiry in 4 days: outside the 3-day warning period.

These values help check whether FreshTrack correctly handles product quantities and identifies approaching and expired products.
