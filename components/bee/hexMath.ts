// Flat-top hexagon geometry helpers, used to build honeycomb grids in SVG.

export function hexPoints(cx: number, cy: number, r: number): string {
  const pts: string[] = []
  for (let i = 0; i < 6; i += 1) {
    const angle = (Math.PI / 180) * (60 * i)
    const x = cx + r * Math.cos(angle)
    const y = cy + r * Math.sin(angle)
    pts.push(`${x.toFixed(2)},${y.toFixed(2)}`)
  }
  return pts.join(' ')
}

export type HexCell = { cx: number; cy: number }

// Produces hex centers tiling a width x height box (with a little overscan
// so the grid bleeds off the edges rather than stopping mid-row).
export function hexGrid(width: number, height: number, r: number): HexCell[] {
  const hSpacing = r * 1.5
  const vSpacing = Math.sqrt(3) * r
  const cells: HexCell[] = []
  const cols = Math.ceil(width / hSpacing) + 2
  const rows = Math.ceil(height / vSpacing) + 2

  for (let col = -1; col < cols; col += 1) {
    const cx = col * hSpacing
    const offset = col % 2 !== 0 ? vSpacing / 2 : 0
    for (let row = -1; row < rows; row += 1) {
      const cy = row * vSpacing + offset
      cells.push({ cx, cy })
    }
  }
  return cells
}
