declare module "node:child_process" {
  export type SpawnSyncOptionsWithStringEncoding = {
    encoding: "utf8";
    input?: string;
  };

  export type SpawnSyncReturns = {
    status: number | null;
    stdout: string;
    stderr: string;
    error?: Error;
  };

  export function spawnSync(
    command: string,
    args: string[],
    options: SpawnSyncOptionsWithStringEncoding
  ): SpawnSyncReturns;
}

declare const process: {
  platform: string;
};
