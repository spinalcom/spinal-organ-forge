"use strict";
/*
 * Copyright 2026 SpinalCom - www.spinalcom.com
 *
 * This file is part of SpinalCore.
 *
 * Please read all of the following terms and conditions
 * of the Software license Agreement ("Agreement")
 * carefully.
 *
 * This Agreement is a legally binding contract between
 * the Licensee (as defined below) and SpinalCom that
 * sets forth the terms and conditions that govern your
 * use of the Program. By installing and/or using the
 * Program, you agree to abide by all the terms and
 * conditions stated or referenced herein.
 *
 * If you do not agree to abide by these terms and
 * conditions, do not demonstrate your acceptance and do
 * not install or use the Program.
 * You should have received a copy of the license along
 * with this file. If not, see
 * <http://resources.spinalcom.com/licenses.pdf>.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.hubFileRequest = hubFileRequest;
const connector = require("spinal-core-connectorjs");
/**
 * The URL and headers to read the file of a Path (GET /sceen/_?u=<serverId>): with spinal-core-connectorjs 2.6.0
 * and later, the session in a header for the hubs that need it (4.3.0 and later); with an older connector, or no
 * connection yet, the URL given and no header, as before.
 */
function hubFileRequest(serverId, fallbackUrl, fs) {
    const pathFileRequest = connector.pathFileRequest;
    if (typeof pathFileRequest === 'function') {
        try {
            return fs ? pathFileRequest(serverId, fs) : pathFileRequest(serverId);
        }
        catch (e) {
            // no connection yet: as before
        }
    }
    return { url: fallbackUrl, headers: {} };
}
//# sourceMappingURL=hubFileRequest.js.map