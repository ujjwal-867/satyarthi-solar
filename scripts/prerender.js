import fs from "node:fs";
import path from "node:path";

const distDir = path.resolve("dist");
const baseHtmlPath = path.join(distDir, "index.html");

if (!fs.existsSync(baseHtmlPath)) {
  console.error("❌ dist/index.html not found. Run vite build first.");
  process.exit(1);
}

const baseHtml = fs.readFileSync(baseHtmlPath, "utf8");

const routes = [
  {
    route: "/",
    title: "Solar Panel Installation in Gorakhpur | Commercial & Rooftop Solar | Satyarthi Solar Solution",
    description:
      "Solar Panel Installation in Gorakhpur by Satyarthi Solar Solution (UPNEDA Code: GKP2604066741). Residential & Commercial Solar EPC for homes, schools, hospitals, petrol pumps, showrooms, factories & solar aata chakki.",
    bodyHtml: `
      <main style="font-family:system-ui,-apple-system,sans-serif;max-width:1100px;margin:0 auto;padding:24px;color:#0f172a;line-height:1.6;">
        <header style="border-bottom:1px solid #e2e8f0;padding-bottom:16px;margin-bottom:24px;">
          <p style="font-size:12px;font-weight:700;color:#1d4ed8;text-transform:uppercase;margin:0;">UPNEDA Empanelled Vendor • Code: GKP2604066741 • GST: 09JCNPS2666N1ZE</p>
          <h1 style="font-size:32px;font-weight:900;margin:8px 0;">Solar Panel Installation in Gorakhpur</h1>
          <p style="font-size:16px;color:#334155;margin:0;">Satyarthi Solar Solution — Residential &amp; Commercial Solar EPC in Gorakhpur, Motiram Adda, Deoria Road &amp; Purvanchal (273202). Claim up to ₹1,08,000 PM Surya Ghar subsidy, 25-year panel warranty, and 6–7% bank loan.</p>
          <p style="margin-top:12px;"><strong>24×7 Helpline:</strong> +91 8112991941 | <strong>Office:</strong> +91 8112991441 | <a href="/on-grid">On-Grid Solar</a> • <a href="/off-grid">Off-Grid &amp; Aata Chakki</a> • <a href="/appliances">Electronics Showroom</a> • <a href="/gallery">Real Projects</a> • <a href="/certificates">Certificates</a></p>
        </header>
        <section style="margin-bottom:24px;">
          <h2>PM Surya Ghar &amp; Commercial Solar Solutions</h2>
          <ul>
            <li><strong>Up to ₹1,08,000 Direct Subsidy:</strong> ₹78,000 Central + ₹30,000 UP State DBT subsidy</li>
            <li><strong>300 Units Free Electricity / Month:</strong> Significant reduction in monthly power bills</li>
            <li><strong>Commercial &amp; Industrial Solar (5 kW – 100 kW+):</strong> Turnkey plants for schools, hospitals, petrol pumps, showrooms, cold storages, factories, and diesel-free solar aata chakkis with 40% accelerated tax depreciation</li>
            <li><strong>6–7% Bank Loan via JanSamarth:</strong> Easy monthly EMI facility</li>
            <li><strong>UP Special Scheme till 31 March 2027:</strong> Valid for residential rooftop systems</li>
          </ul>
        </section>
        <section>
          <h2>Official Solar Rate List &amp; Estimates</h2>
          <ul>
            <li><strong>1 kW On-Grid:</strong> ₹85,000 gross | ₹45,000 subsidy | ₹40,000 est. net cost</li>
            <li><strong>2 kW On-Grid:</strong> ₹1,40,000 gross | ₹90,000 subsidy | ₹50,000 est. net cost</li>
            <li><strong>3 kW On-Grid:</strong> ₹1,90,000 gross | ₹1,08,000 max subsidy | ₹82,000 est. net cost</li>
            <li><strong>5 kW / 10 kW Commercial:</strong> ₹3,00,000 / ₹6,00,000 with 40% accelerated tax depreciation</li>
          </ul>
        </section>
      </main>`
  },
  {
    route: "/on-grid",
    title: "PM Surya Ghar On-Grid Solar in Gorakhpur (Up to ₹1,08,000 Subsidy) | Satyarthi Solar",
    description: "Official PM Surya Ghar On-Grid rooftop solar rates and subsidy breakdown in Gorakhpur & UP East by UPNEDA vendor Satyarthi Solar Solution.",
    bodyHtml: `
      <main style="font-family:system-ui,-apple-system,sans-serif;max-width:1100px;margin:0 auto;padding:24px;color:#0f172a;line-height:1.6;">
        <h1>PM Surya Ghar On-Grid Solar in Gorakhpur</h1>
        <p>UPNEDA Empanelled Vendor (Code: GKP2604066741). Residential rooftop systems from 1 kW to 10 kW with UPPCL net metering and up to ₹1,08,000 direct bank DBT subsidy.</p>
        <p>Call +91 8112991941 for a free site survey at Motiram Adda, Deoria Road, Gorakhpur.</p>
      </main>`
  },
  {
    route: "/off-grid",
    title: "Off-Grid Solar & Solar Aata Chakki Price List in Gorakhpur | Satyarthi Solar",
    description: "Battery backup off-grid solar systems and 10HP-25HP diesel-free Solar Aata Chakki VFD systems in Gorakhpur & Purvanchal.",
    bodyHtml: `
      <main style="font-family:system-ui,-apple-system,sans-serif;max-width:1100px;margin:0 auto;padding:24px;color:#0f172a;line-height:1.6;">
        <h1>Off-Grid Solar &amp; Diesel-Free Solar Aata Chakki</h1>
        <p>Heavy-duty off-grid PCU systems, tall tubular/lithium batteries, and 10 HP to 25 HP Solar VFD drives for flour mills (Aata Chakki) across Gorakhpur, Deoria, and Kushinagar.</p>
        <p>Call +91 8112991941 for site inspection.</p>
      </main>`
  },
  {
    route: "/appliances",
    title: "Solar Smart Appliances & Electronics Showroom in Motiram Adda Gorakhpur | Satyarthi Solar",
    description: "Authorized electronics showroom in Motiram Adda, Gorakhpur offering 5-Star Inverter ACs, refrigerators, desert coolers, and solar combos.",
    bodyHtml: `
      <main style="font-family:system-ui,-apple-system,sans-serif;max-width:1100px;margin:0 auto;padding:24px;color:#0f172a;line-height:1.6;">
        <h1>Satyarthi Solar &amp; Home Electronics Showroom</h1>
        <p>Visit our showroom at Motiram Adda, Deoria Road, Gorakhpur for 5-Star Inverter Split ACs, double-door refrigerators, desert coolers, washing machines, and solar-compatible appliances.</p>
      </main>`
  },
  {
    route: "/gallery",
    title: "Real Solar Installation Sites in Gorakhpur & Purvanchal | Satyarthi Solar",
    description: "Field documentation and real rooftop solar installations across Gorakhpur, Deoria, and Kushinagar supervised by Er. Satya Prakash Satyarthi.",
    bodyHtml: `
      <main style="font-family:system-ui,-apple-system,sans-serif;max-width:1100px;margin:0 auto;padding:24px;color:#0f172a;line-height:1.6;">
        <h1>Real Rooftop Solar Installations in Gorakhpur &amp; Purvanchal</h1>
        <p>Browse real residential, elevated pergola, commercial, and solar Aata Chakki installations engineered under the supervision of Er. Satya Prakash Satyarthi (UPNEDA Code: GKP2604066741).</p>
      </main>`
  },
  {
    route: "/certificates",
    title: "UPNEDA Empanelled Solar Vendor Certificates (Code: GKP2604066741) | Satyarthi Solar",
    description: "Official UPNEDA empanelment letter, GSTIN, MSME Udyam registration, and authorized dealership certificates for Satyarthi Solar Solution.",
    bodyHtml: `
      <main style="font-family:system-ui,-apple-system,sans-serif;max-width:1100px;margin:0 auto;padding:24px;color:#0f172a;line-height:1.6;">
        <h1>Official Government &amp; Dealership Certificates</h1>
        <p>UPNEDA Empanelment Vendor Code: GKP2604066741 | GSTIN: 09JCNPS2666N1ZE | MSME Udyam: UDYAM-UP-32-0049022 | Authorized Dealer Certificates.</p>
      </main>`
  },
  {
    route: "/admin",
    title: "Admin Portal | Satyarthi Solar Solution",
    description: "Staff and admin portal for managing leads, solar prices, and offers.",
    bodyHtml: `
      <main style="font-family:system-ui,-apple-system,sans-serif;max-width:720px;margin:0 auto;padding:24px;color:#0f172a;line-height:1.6;">
        <h1>Satyarthi Solar Admin Portal</h1>
        <p>Please enable JavaScript to sign in and manage quotes, site visits, solar pricing, and offers.</p>
      </main>`
  }
];

for (const item of routes) {
  let html = baseHtml;
  html = html.replace(/<title>.*?<\/title>/s, `<title>${item.title}</title>`);
  html = html.replace(
    /<meta name="description" content=".*?" \/>/,
    `<meta name="description" content="${item.description}" />`
  );
  html = html.replace(
    /<link rel="canonical" href=".*?" \/>/,
    `<link rel="canonical" href="https://satyarthisolarsolution.in${item.route === "/" ? "/" : item.route}" />`
  );
  html = html.replace(
    '<div id="root"></div>',
    `<div id="root">${item.bodyHtml}</div>`
  );

  const outPath =
    item.route === "/"
      ? path.join(distDir, "index.html")
      : path.join(distDir, item.route.replace(/^\//, ""), "index.html");

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, "utf8");
  console.log(`✅ Pre-rendered: ${outPath}`);
}
