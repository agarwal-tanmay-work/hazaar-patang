---
name: Hazaar Patang
description: Rooftops at dusk in January, a thousand paper kites, and a chit of kite paper to write on.
colors:
  ink: "#231a2e"
  ink-soft: "#5b4a5e"
  paper: "#fbf1dc"
  paper-deep: "#f1e0bd"
  cream: "#fff4dd"
  cream-soft: "#e9dccb"
  rani: "#c3195c"
  rani-deep: "#9c0f47"
  mor: "#0b6a70"
  haldi: "#f7b718"
  night-top: "#0c1434"
  night-mid: "#2d315e"
  night-low: "#87506b"
  dusk-top: "#142148"
  dusk-mid: "#57466f"
  dusk-low: "#f29a5e"
typography:
  display:
    fontFamily: "Anek Devanagari"
    fontSize: "clamp(3.4rem, 7.4vw, 6rem)"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Anek Latin, Anek Devanagari"
    fontSize: "clamp(1.8rem, 3.3vw, 2.9rem)"
    fontWeight: 750
    lineHeight: 1.06
    letterSpacing: "-0.012em"
  paper-title:
    fontFamily: "Anek Latin, Anek Devanagari"
    fontSize: "clamp(1.45rem, 2vw, 1.9rem)"
    fontWeight: 700
    lineHeight: 1.06
    letterSpacing: "-0.012em"
  body:
    fontFamily: "Anek Latin, Anek Devanagari"
    fontSize: "clamp(16px, .55vw + 11px, 18.5px)"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
rounded:
  strip: "6px"
  button: "7px"
  paper: "9px"
spacing:
  edge: "clamp(20px, 5.2vw, 84px)"
  bar: "64px"
components:
  button-main:
    backgroundColor: "{colors.rani}"
    textColor: "{colors.cream}"
    rounded: "{rounded.button}"
    padding: "11px 22px 10px"
  button-yes:
    backgroundColor: "{colors.mor}"
    textColor: "{colors.cream}"
    rounded: "{rounded.button}"
    padding: "11px 30px 10px"
  strip:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.strip}"
    padding: "8px 16px 7px"
  paper:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.paper}"
    padding: "clamp(20px, 2.2vw, 32px)"
---

# Design

## Overview

The whole app happens in one place: a rooftop in an Indian town in the middle of January, looking up. There is one sky and one kind of paper, and nothing else.

- **The sky is for looking.** It holds the kites, the hour, the season, the count, the chart and the fight. Words that belong to it sit straight on it.
- **Paper is for doing.** Anything you write, answer or press sits on a sheet of kite paper with a faint fold down the middle.

The kites are not decoration. Each of the thousand is one row of the simulation, and it stays the same kite in the flight, in the number, in the heaps and in the second flight.

## Colors

The names are the names a kite seller would use.

| Name | Used for |
| --- | --- |
| Rani (pink) | The one thing to press next, your own kite, and dates |
| Mor (peacock) | Answering the phone and sending to a friend |
| Haldi (turmeric) | Names on the sky, the keyboard ring, the shout when a string is cut, a tied string |
| Ink and paper | Everything you read or write on paper |
| Cream | Everything you read on the sky |

The sky's own colours are worked out from the time and the month: dusk on arrival, a full day during the flight, night on 31 December, grey in the monsoon, pale in May. Every text colour has a contrast of at least 4.5 to 1 with what is behind it, and most have more than 6.

## Typography

One family, Anek, because it was drawn for ten scripts at once. A line of Tamil and a line of English have the same weight and the same humour. Width and weight do the work that a second typeface would do: the name is wide and heavy, buttons are slightly narrow, numbers in lists line up.

Indian scripts need more air than Latin. When the page is not in English the line height goes up and the tight letter spacing goes away.

## Layout

- Words live on the left, the people on the roof stand at the centre right, and the hand that holds the strings is the point everything rises from.
- The kites move aside for words. Pages that need it measure their own text and tell the sky which area to leave clear.
- On a phone the paper rises from the bottom, under the thumb. The sky keeps the top.
- When a language needs more lines, the list of causes gives up a row before it gives up legibility.

## Elevation & Depth

Depth comes from the sky: near kites are larger and slower to react, and far roofs are paler. Paper casts one long soft shadow, because it is close to you. Buttons have a small shadow of their own colour. Nothing glows and nothing is made of glass.

## Shapes

A kite is a square on its corner, and that shape is used wherever a marker is needed: bullets in the list of answers, the pointer on the calendar, the mark beside a day that has a string. Corners on paper are small, the way a cut sheet looks.

Kites are drawn the way they are made: one sheet of tissue, a straight spine, a bent bow, a small tail. There are twelve patterns for yours. Every caller flies their own: gold trim for the wedding, stitches for the quilt, slanted cuts for the aunt with the kaju katli, drops for the rain.

## Components

- **Strips** are small paper labels on the sky, for the date, the count and what was just cut.
- **Hold to speak** is a dark button that fills with rani as your voice gets louder, so you can see that it hears you.
- **The string** frays or tightens with each answer. It shows the score, and there is no number beside it.
- **Heaps** are rows of the real fallen kites, all at one size, so they can be compared by eye.
- **The shout** (वो काटा!) is the only big moment of type after the first screen. It happens once per win.

Motion follows the kites. They have weight, they lag behind the hand, and the wind never quite stops. Paper arrives in about half a second and then holds still. People who ask their device for less motion get still kites and no flourishes.

Sound is built in the browser: wind, a tanpura that thins out as the sky empties, a snip, a dhol and an old telephone.

## Do's and Don'ts

- **Do** put the most important thing on the sky and the next action on paper.
- **Do** let the kites carry information. If a kite is on screen, it is one of the thousand.
- **Do** write the way people talk, in every language, and rewrite jokes instead of translating them.
- **Don't** add cards, badges, charts or icons where a kite or a plain sentence will do.
- **Don't** put small text above a heading to introduce it.
- **Don't** use rani for more than one button on a page.
- **Don't** count streaks, or show a missed day in red.
- **Don't** show glass-coated or nylon string as something good. It hurts birds and people.
