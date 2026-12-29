// Vlak met 1 zijde Curve
export default function curvePath(curvePoints) {
  /* 
  * viewbox (0 0 1 1)
  * curvePoints:
  * {
  *  randRB:  { x: 0.8, y: 0 },
  *  randLO: { x: 0, y: 0.9 },
  *  vectorRB:   { x: 0.75, y: 0.5 },
  *  vectorLO:  { x: 0.5, y: 0.8 }
  * }
  * 
  */
  // Path opbouwen
  let path = 'M 0 0 '
  // Extra hoek rechtsboven wanneer curveRB rechts zit
  if (curvePoints.randRB.x >= 1) { path += 'L 1 0 ' }
  // Naar RB randpunt
  path += `L ${curvePoints.randRB.x} ${curvePoints.randRB.y} `
  // Bézier-curve via beide curvePunten naar rand LO
  path += `C
    ${curvePoints.vectorRB.x} ${curvePoints.vectorRB.y},
    ${curvePoints.vectorLO.x} ${curvePoints.vectorLO.y},
    ${curvePoints.randLO.x} ${curvePoints.randLO.y} `
  // Linkeronderhoek alleen toevoegen als LO niet links zit
  if (curvePoints.randLO.x > 0) { path += 'L 0 1 '}
  path += 'Z'

  return path
}
