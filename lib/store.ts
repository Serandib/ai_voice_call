import fs from "fs";
import os from "os";
import path from "path";
import { defaultWeek } from "./blank";
import { LANGUAGES } from "./languages";
import { emptyDatabase } from "./seed";
import type { Company, Database } from "./types";

const projectFile = path.join(process.cwd(), "data", "db.json");
const onVercel = Boolean(process.env.VERCEL);

function storageFile() {
  // The deployment filesystem is read-only. /tmp is the only place a function can write,
  // and it lasts only for that one running instance.
  return onVercel ? path.join(os.tmpdir(), "front-office-db.json") : projectFile;
}

let memory: Database | null = null;
let chain: Promise<void> = Promise.resolve();

function normalizeCompany(raw: Partial<Company>): Company {
  const now = new Date().toISOString();
  return {
    id: raw.id || "co_unknown",
    slug: raw.slug || "",
    name: raw.name || "Untitled company",
    industry: raw.industry || "",
    phone: raw.phone || "",
    address: raw.address || "",
    timezone: raw.timezone || "UTC",
    active: raw.active !== false,
    acceptAppointments: raw.acceptAppointments !== false,
    allowTransfer: raw.allowTransfer !== false,
    transferNumber: raw.transferNumber || "",
    languages: (() => {
      const known = (raw.languages || []).filter((code) => LANGUAGES.some((language) => language.code === code)).slice(0, 2);
      return known.length ? known : ["en", "si"];
    })(),
    greeting: raw.greeting || {},
    about: raw.about || {},
    hours: raw.hours?.length === 7 ? raw.hours : defaultWeek(),
    services: raw.services || [],
    faqs: raw.faqs || [],
    internalNotes: raw.internalNotes || "",
    createdAt: raw.createdAt || now,
    updatedAt: raw.updatedAt || now,
  };
}

function parseDb(raw: string): Database {
  const parsed = JSON.parse(raw) as Partial<Database>;
  return {
    companies: (parsed.companies || []).map((company) => normalizeCompany(company)),
    calls: parsed.calls || [],
    requests: parsed.requests || [],
  };
}

function readDisk(): Database {
  if (onVercel && memory) return memory;

  const file = storageFile();
  try {
    if (fs.existsSync(file)) {
      const db = parseDb(fs.readFileSync(file, "utf8"));
      if (onVercel) memory = db;
      return db;
    }
  } catch (error) {
    console.error("Front Office could not read the database file.", error);
    if (!onVercel) throw error;
  }

  const seeded = emptyDatabase();
  if (onVercel) {
    // data/db.json is not deployed (it is gitignored), and creating it here throws.
    memory = seeded;
    return seeded;
  }
  writeDisk(seeded);
  return seeded;
}

function writeDisk(db: Database) {
  if (onVercel) memory = db;
  const file = storageFile();
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const temp = `${file}.tmp`;
    fs.writeFileSync(temp, JSON.stringify(db, null, 2));
    fs.renameSync(temp, file);
  } catch (error) {
    if (!onVercel) throw error;
    console.error("Front Office could not save the database on this Vercel instance.", error);
  }
}

export function getDb() {
  return readDisk();
}

export function updateDb<T>(mutator: (db: Database) => T | Promise<T>): Promise<T> {
  const run = chain.then(async () => {
    const db = readDisk();
    const value = await mutator(db);
    db.calls = db.calls.slice(0, 200);
    db.requests = db.requests.slice(0, 300);
    writeDisk(db);
    return value;
  });
  chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}
