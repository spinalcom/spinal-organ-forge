"use strict";
/*
 * Copyright 2024 SpinalCom - www.spinalcom.com
 *
 * This file is part of SpinalCore.
 *
 * Please read all of the following terms and conditions
 * of the Free Software license Agreement ("Agreement")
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
exports.spinalApsManager = exports.SpinalApsManager = void 0;
const oss_1 = require("@aps_sdk/oss");
const autodesk_sdkmanager_1 = require("@aps_sdk/autodesk-sdkmanager");
const authentication_1 = require("@aps_sdk/authentication");
const model_derivative_1 = require("@aps_sdk/model-derivative");
const config_1 = require("../config");
class SpinalApsManager {
    // #region singleton
    constructor() {
        const sdk = autodesk_sdkmanager_1.SdkManagerBuilder.create().build();
        this.authenticationClient = new authentication_1.AuthenticationClient({ sdkManager: sdk });
        this.ossClient = new oss_1.OssClient({ sdkManager: sdk });
        this.modelDerivativeClient = new model_derivative_1.ModelDerivativeClient({ sdkManager: sdk });
    }
    static getInstance() {
        return new SpinalApsManager();
    }
    // #endregion
    // #region getToken
    async getToken(scopes) {
        const res = await this.authenticationClient.getTwoLeggedToken(config_1.CLIENT_ID, config_1.CLIENT_SECRET, scopes);
        return res.access_token;
    }
    // #endregion
    // #region getAuthAndCreateBucket
    async getAuthAndCreateBucket(bucketKey) {
        const token = await this.getToken([
            authentication_1.Scopes.CodeAll,
            authentication_1.Scopes.DataCreate, authentication_1.Scopes.DataWrite, authentication_1.Scopes.DataRead,
            authentication_1.Scopes.BucketCreate, authentication_1.Scopes.BucketRead,
        ]);
        await this.ensureBucketExists(bucketKey, token);
        return token;
    }
    // #endregion
    // #region ensureBucketExists
    async ensureBucketExists(bucketKey, token) {
        try {
            await this.ossClient.getBucketDetails(bucketKey, {
                accessToken: token
            });
        }
        catch (err) {
            if (err.axiosError.response.status === 404) {
                await this.ossClient.createBucket(oss_1.Region.Emea, {
                    bucketKey: bucketKey,
                    policyKey: oss_1.PolicyKey.Transient
                }, {
                    accessToken: token
                });
            }
            else {
                throw err;
            }
        }
    }
}
exports.SpinalApsManager = SpinalApsManager;
exports.spinalApsManager = SpinalApsManager.getInstance();
//# sourceMappingURL=SpinalApsManager.js.map