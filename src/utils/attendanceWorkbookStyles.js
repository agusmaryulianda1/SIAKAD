import { CFB, write } from "xlsx/xlsx.mjs";

const font = (color, size, bold = true) =>
  `<font>${bold ? "<b/>" : ""}<sz val="${size}"/><color rgb="FF${color}"/><name val="Calibri"/></font>`;
const fill = (color) => `<fill><patternFill patternType="solid"><fgColor rgb="FF${color}"/><bgColor indexed="64"/></patternFill></fill>`;
const line = (side) => `<${side} style="thin"><color rgb="FFC7D9EF"/></${side}>`;
const styles = {
  school: [1, 2, 0, "left"],
  department: [2, 2, 0, "left"],
  title: [3, 3, 0, "left"],
  section: [4, 3, 0, "left"],
  label: [4, 3, 1, "left"],
  value: [0, 4, 1, "left"],
  statistic: [3, 4, 1, "right"],
  header: [2, 2, 1, "center"],
  text: [0, 4, 1, "left"],
  number: [0, 4, 1, "right"],
};

// ponytail: SheetJS CE writes cell values but not custom styles or panes. Patch only its generated OOXML; replace this adapter if the writer gains native support.
export function writeStyledWorkbook(workbook, layouts) {
  const archive = CFB.read(new Uint8Array(write(workbook, { type: "array", bookType: "xlsx" })), { type: "array" });
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  function update(path, transform) {
    const entry = CFB.find(archive, `/${path}`);
    entry.content = encoder.encode(transform(decoder.decode(entry.content)));
    entry.size = entry.content.length;
  }
  function append(xml, tag, entries) {
    return xml.replace(new RegExp(`<${tag} count="(\\d+)">([\\s\\S]*?)</${tag}>`),
      (_, count, body) => `<${tag} count="${Number(count) + entries.length}">${body}${entries.join("")}</${tag}>`);
  }
  const styleIndexes = {};
  update("xl/styles.xml", (xml) => {
    const xfs = xml.match(/<cellXfs count="(\d+)">([\s\S]*?)<\/cellXfs>/);
    const formats = [...xfs[2].matchAll(/\bnumFmtId="(\d+)"/g)].map((match) => match[1]);
    const extra = [];
    for (const [name, [fontId, fillId, borderId, horizontal]] of Object.entries(styles)) {
      styleIndexes[name] = formats.map((numFmtId) => {
        const index = Number(xfs[1]) + extra.length;
        extra.push(`<xf numFmtId="${numFmtId}" fontId="${fontId}" fillId="${fillId}" borderId="${borderId}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="${horizontal}" vertical="center" wrapText="1"/></xf>`);
        return index;
      });
    }
    xml = append(xml, "fonts", [font("FFFFFF", 15), font("FFFFFF", 11), font("172554", 16), font("172554", 11)]);
    xml = append(xml, "fills", [fill("1E3A8A"), fill("E8F1FC"), fill("FFFFFF")]);
    xml = append(xml, "borders", [`<border>${["left", "right", "top", "bottom"].map(line).join("")}<diagonal/></border>`]);
    return append(xml, "cellXfs", extra);
  });
  layouts.forEach(({ cells, freeze }, i) => {
    update(`xl/worksheets/sheet${i + 1}.xml`, (xml) => {
      xml = xml.replace(/<c\b([^>]*\br="([A-Z]+\d+)"[^>]*)>/g, (tag, attrs, address) => {
        if (!cells[address]) return tag;
        const original = attrs.match(/ s="(\d+)"/);
        const index = styleIndexes[cells[address]][Number(original?.[1] ?? 0)];
        return `<c${attrs.replace(/ s="\d+"/, "")} s="${index}">`;
      });
      return freeze ? xml.replace('<sheetView workbookViewId="0"/>',
        `<sheetView workbookViewId="0"><pane ySplit="${freeze}" topLeftCell="A${freeze + 1}" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A${freeze + 1}" sqref="A${freeze + 1}"/></sheetView>`) : xml;
    });
  });
  return CFB.write(archive, { type: "array", fileType: "zip", compression: true });
}
