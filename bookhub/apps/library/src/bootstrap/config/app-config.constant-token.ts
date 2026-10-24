export const SERVER_CONFIG = Symbol("ServerConfig");

export interface ServerConfig {
  host: string;
  port: number;
}
