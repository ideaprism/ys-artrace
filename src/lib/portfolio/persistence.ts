// Vercel Blob 또는 로컬 JSON 파일에 포트폴리오 인덱스를 저장합니다.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import { get, put } from "@vercel/blob";

import { createSamplePortfolio } from "@/lib/portfolio/sample";
import type { PortfolioIndex } from "@/lib/portfolio/types";

export const PORTFOLIO_INDEX_PATH = "portfolio/index.json";

export interface PortfolioPersistence {
  read(): Promise<PortfolioIndex>;
  write(index: PortfolioIndex): Promise<void>;
}

class BlobPortfolioPersistence implements PortfolioPersistence {
  async read(): Promise<PortfolioIndex> {
    const result = await get(PORTFOLIO_INDEX_PATH, {
      access: "private",
      useCache: false,
    });

    if (!result || result.statusCode === 304 || !result.stream) {
      return createSamplePortfolio();
    }

    const text = await new Response(result.stream).text();
    return JSON.parse(text) as PortfolioIndex;
  }

  async write(index: PortfolioIndex): Promise<void> {
    await put(PORTFOLIO_INDEX_PATH, JSON.stringify(index, null, 2), {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json; charset=utf-8",
    });
  }
}

class LocalPortfolioPersistence implements PortfolioPersistence {
  constructor(private readonly filePath: string) {}

  async read(): Promise<PortfolioIndex> {
    try {
      const text = await readFile(this.filePath, "utf8");
      return JSON.parse(text) as PortfolioIndex;
    } catch {
      return createSamplePortfolio();
    }
  }

  async write(index: PortfolioIndex): Promise<void> {
    await mkdir(dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, JSON.stringify(index, null, 2), "utf8");
  }
}

export function getPortfolioPersistence(): PortfolioPersistence {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    return new BlobPortfolioPersistence();
  }

  if (process.env.NODE_ENV === "production") {
    return new BlobPortfolioPersistence();
  }

  return new LocalPortfolioPersistence(
    process.env.LOCAL_PORTFOLIO_PATH ?? join(process.cwd(), ".local-data", "portfolio-index.json"),
  );
}

export async function readPortfolioIndex(): Promise<PortfolioIndex> {
  return getPortfolioPersistence().read();
}

export async function writePortfolioIndex(index: PortfolioIndex): Promise<void> {
  await getPortfolioPersistence().write(index);
}
