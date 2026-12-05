import * as connector from 'spinal-core-connectorjs';
/**
 * The URL and headers to read the file of a Path (GET /sceen/_?u=<serverId>): with spinal-core-connectorjs 2.6.0
 * and later, the session in a header for the hubs that need it (4.3.0 and later); with an older connector, or no
 * connection yet, the URL given and no header, as before.
 */
export declare function hubFileRequest(serverId: number, fallbackUrl: string, fs?: connector.FileSystem): {
    url: string;
    headers: {
        [name: string]: string;
    };
};
