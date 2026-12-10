export type TargetImageKind = "planet" | "sun" | "star" | "deep-sky" | "unknown";
export interface AstronomicalImage {
  url: string;
  title: string;
  credit: string;
  kind: TargetImageKind;
  source: string;
  note: string;
}
const normalize = (value: string) => value.toLowerCase().normalize("NFKD").replace(/[\\s_-]+/g, "");
const planetNames = ["mercury","venus","earth","mars","jupiter","saturn","uranus","neptune","moon","luna","달","수성","금성","지구","화성","목성","토성","천왕성","해왕성"];
const solarNames = ["sun","sol","태양"];
const englishNames: Record<string,string> = { "수성":"Mercury", "금성":"Venus", "지구":"Earth", "화성":"Mars", "목성":"Jupiter", "토성":"Saturn", "천왕성":"Uranus", "해왕성":"Neptune", "달":"Moon", "태양":"Sun" };
const starNames = ["vega","sirius","polaris","betelgeuse","rigel","deneb","altair","베가","시리우스","북극성","베텔게우스"];
export function classifyTarget(name: string): TargetImageKind {
  const n = normalize(name);
  if (solarNames.some(x => normalize(x) === n)) return "sun";
  if (planetNames.some(x => normalize(x) === n)) return "planet";
  if (starNames.some(x => normalize(x) === n)) return "star";
  if (/^(m\\d+|ngc\\d+|ic\\d+|andromeda|orion|crab|pleiades|sombrero|안드로메다|오리온)/i.test(n)) return "deep-sky";
  return "unknown";
}
async function nasaImage(query: string, kind: TargetImageKind, signal: AbortSignal): Promise<AstronomicalImage> {
  const search = new URL("https://images-api.nasa.gov/search");
  search.searchParams.set("q", query);
  search.searchParams.set("media_type", "image");
  search.searchParams.set("page_size", "30");
  const response = await fetch(search, { signal });
  if (!response.ok) throw new Error("NASA 이미지 검색에 실패했습니다.");
  const json = await response.json();
  const items = json?.collection?.items ?? [];
  const target = normalize(query);
  const item = items.find((entry: any) => {
    const meta = entry?.data?.[0] ?? {};
    const title = normalize(meta.title ?? "");
    return title.includes(target) || target.includes(title);
  }) ?? items[0];
  if (!item) throw new Error("NASA 이미지 데이터베이스에서 이미지를 찾지 못했습니다.");
  const meta = item.data?.[0] ?? {};
  const preview = item.links?.find((link: any) => link.rel === "preview")?.href;
  let imageUrl = preview;
  if (meta.nasa_id) {
    try {
      const assetResponse = await fetch("https://images-api.nasa.gov/asset/" + encodeURIComponent(meta.nasa_id), { signal });
      if (assetResponse.ok) {
        const assets = await assetResponse.json();
        const urls: string[] = assets ?? [];
        imageUrl = urls.find(url => /~large\\.(jpg|jpeg|png)$/i.test(url))
          ?? urls.find(url => /~orig\\.(jpg|jpeg|png)$/i.test(url))
          ?? urls.find(url => /\\.(jpg|jpeg|png)$/i.test(url))
          ?? imageUrl;
      }
    } catch { /* The preview remains a usable fallback. */ }
  }
  if (!imageUrl) throw new Error("NASA 이미지 미리보기 주소가 없습니다.");
  return { url: imageUrl, title: meta.title ?? query, credit: meta.center ?? "NASA Image and Video Library", kind, source: "NASA Images", note: "NASA 이미지 라이브러리에서 검색한 실제 관측·탐사 이미지입니다. 원본 관측 조건은 자료별로 다를 수 있습니다." };
}
async function panStarrsCutout(raHours: number, decDegrees: number, signal: AbortSignal): Promise<AstronomicalImage> {
  const raDegrees = raHours * 15;
  const listUrl = new URL("https://ps1images.stsci.edu/cgi-bin/ps1filenames.py");
  listUrl.searchParams.set("ra", String(raDegrees));
  listUrl.searchParams.set("dec", String(decDegrees));
  listUrl.searchParams.set("filters", "grizy");
  const response = await fetch(listUrl, { signal });
  if (!response.ok) throw new Error("Pan-STARRS 이미지 목록을 가져오지 못했습니다.");
  const text = await response.text();
  const lines = text.trim().split(/\\r?\\n/).filter(Boolean);
  if (lines.length < 2) throw new Error("이 좌표에 Pan-STARRS 관측 이미지가 없습니다.");
  const header = lines[0].trim().split(/\\s+/);
  const filenameIndex = header.indexOf("filename");
  const filterIndex = header.indexOf("filter");
  const rows = lines.slice(1).map(line => line.trim().split(/\\s+/));
  const row = rows.find(columns => columns[filterIndex] === "i") ?? rows.find(columns => columns[filterIndex] === "r") ?? rows[0];
  const filename = row?.[filenameIndex >= 0 ? filenameIndex : row.length - 1];
  if (!filename) throw new Error("Pan-STARRS 관측 파일을 찾지 못했습니다.");
  const image = new URL("https://ps1images.stsci.edu/cgi-bin/fitscut.cgi");
  image.searchParams.set("ra", String(raDegrees));
  image.searchParams.set("dec", String(decDegrees));
  image.searchParams.set("size", "480");
  image.searchParams.set("format", "jpg");
  image.searchParams.set("red", filename);
  return { url: image.toString(), title: "Pan-STARRS sky cutout", credit: "STScI / Pan-STARRS1", kind: "deep-sky", source: "Pan-STARRS DR1", note: "선택 좌표 주변의 실제 광시야 관측 자료입니다. 행성·태양에는 사용할 수 없으며, 모든 좌표에 관측 자료가 존재하는 것은 아닙니다." };
}
export async function findAstronomicalImage(input: { name: string; raHours: number | null; decDegrees: number | null; signal: AbortSignal }): Promise<AstronomicalImage> {
  const { name, raHours, decDegrees, signal } = input;
  const kind = classifyTarget(name);
  if (kind === "planet" || kind === "sun") { const query = kind === "sun" ? "Solar Dynamics Observatory Sun" : (englishNames[name] ?? name) + " planet NASA"; return nasaImage(query, kind, signal); }
  if (raHours !== null && decDegrees !== null) {
    try { return await panStarrsCutout(raHours, decDegrees, signal); }
    catch (error) {
      if (signal.aborted) throw error;
    }
  }
  return nasaImage(name, kind, signal);
}
