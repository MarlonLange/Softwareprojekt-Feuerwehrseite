#set rect(
  width: 120%,
  height: 10%,
  outset: (x: 90pt, y: 8pt),
)

#set page(
  paper: "a4",
  flipped: true,
  header: rect(fill: red),
  footer: rect(fill: red),
)

#set text(
  font: "Liberation Sans",
  size: 19pt,
  lang: "de"
)

#set par(
  justify: true,
  leading: 1.5em,
)

#show link: set text(
  fill: blue
)

#show heading: set text(font: "Liberation Sans", weight: "bold")

#show heading.where(level: 1): set block(above: 3em, below: 1.5em)
#show heading.where(level: 2): set block(above: 1.5em, below: 1.5em)
#show heading.where(level: 3): set block(above: 2em, below: 1em)

#show figure: set block(above: 2em, below: 2.5em)
#show figure: set align(left)

#show figure.where(kind: image): set figure(supplement: "Abbildung")
#show figure.where(kind: table): set figure(supplement: "Tabelle")

#show figure.where(kind: table): set figure.caption(position: top)

#show figure.caption: c => [
  #set par(leading: 1em)
  #text(weight: "bold")[#c.supplement #context counter(figure.where(supplement: c.supplement)).display()#c.separator]#c.body
]

#include "Kapitel/00_Deckblatt.typ"

#set page(
  header: none,
  footer: none,
)

#set heading(numbering: "1.1")

#outline(title: "Inhaltsverzeichnis", depth: 2)

#pagebreak()

#counter(page).update(1)

#set page(
  numbering: "1",
  footer: [
    #rect(fill: red)
    #align(right)[#context(counter(page).display())]
  ],
)

#include "Kapitel/01_Idee.typ"

#include "Kapitel/02_Funktionen.typ"

#include "Kapitel/03_Aufwandsschätzung.typ"

#include "Kapitel/04_PM_Methode.typ"

#include "Kapitel/05_QA.typ"

#include "Kapitel/06_Wahl_Tech_Stack.typ"

#set page(
  header: none,
  footer: none,
)

#include "Kapitel/07_Quellenverzeichnis.typ"