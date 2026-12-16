/**
 * Copyright (c) 2017-present, Facebook, Inc.
 * All rights reserved.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @format
 */
import Api from './api';
import HTTP_STATUS from './http-status';
const axios = require("axios");

/**
 * Isomorphic Http Promise Requests Class
 * @flow
 */
export default class Http {
  /**
   * Request
   * @param   {String}  method
   * @param   {String}  url
   * @param   {Object}  [data]
   * @return  {Promise}
   */
  static request(
    method: string,
    url: string,
    data: Object,
    files: Object,
    useMultipartFormData: Boolean,
    showHeader: Boolean,
  ): Promise<*> {
    if (typeof window !== 'undefined' && window.XMLHttpRequest) {
      return Http.xmlHttpRequest(method, url, data);
    }
    return Http.requestPromise(method, url, data, files, useMultipartFormData, showHeader);
  }

  /**
   * XmlHttpRequest request
   * @param   {String}  method
   * @param   {String}  url
   * @param   {Object}  [data]
   * @return  {Promise}
   */
  static xmlHttpRequest(method, url, data): Promise<*> {
    return new Promise((resolve, reject) => {
      const request = new window.XMLHttpRequest();
      request.open(method, url);
      request.onload = function() {
        const headers = {};
        request.getAllResponseHeaders().trim().split(/\r?\n/).forEach(line => {
          const separator = line.indexOf(':');
          if (separator > 0) {
            headers[line.slice(0, separator).toLowerCase()] = line.slice(separator + 1).trim();
          }
        });
        let body;
        try {
          body = request.responseText ? JSON.parse(request.responseText) : null;
        } catch (error) {
          error.response = {data: request.responseText, status: request.status, headers};
          reject(error);
          return;
        }
        // Match the Axios response shape consumed by FacebookAdsApi.call.
        const response = {data: body, status: request.status, headers};
        if (request.status >= 200 && request.status < 300) {
          resolve(response);
        } else {
          const error = new Error('HTTP request failed');
          error.response = response;
          reject(error);
        }
      };
      const rejectTransport = () => {
        const error = new Error('XMLHttpRequest failed or was interrupted');
        error.request = request;
        reject(error);
      };
      request.onerror = rejectTransport;
      request.onabort = rejectTransport;
      request.ontimeout = rejectTransport;
      request.setRequestHeader('Content-Type', 'application/json');
      request.setRequestHeader('Accept', 'application/json');
      request.send(method === 'GET' || method === 'HEAD' ? null : JSON.stringify(data));
    });
  }

  /**
   * Request Promise
   * @param   {String}  method The HTTP method name (e.g. 'GET').
   * @param   {String}  url A full URL string.
   * @param   {Object}  [data] A mapping of request parameters where a key
   *   is the parameter name and its value is a string or an object
   *   which can be JSON-encoded.
   * @param   {Object}  [files] An optional mapping of file names to ReadStream
   *   objects. These files will be attached to the request.
   * @param   {Boolean} [useMultipartFormData] An optional flag to call with
   *   multipart/form-data.
   * @return  {Promise}
   */
  static requestPromise(
    method: string,
    url: string,
    data: Object,
    files: Object,
    useMultipartFormData: Boolean = false,
    showHeader: Boolean = false,
  ): Promise<*> {
    const options = {
      method: method,
      url: url,
      baseURL: Api.GRAPH,
      json: !useMultipartFormData,
      headers: {'User-Agent': `fbbizsdk-nodejs-v${Api.SDK_VERSION}`},
      data: Object,
      resolveWithFullResponse: showHeader,
    };
    // Prevent null or undefined input
    // because it can be merged with the files argument later
    if (!data) {
      data = {};
    }

    options.data = data;

    // Handle file attachments if provided
    if (useMultipartFormData || (files && Object.keys(files).length > 0)) {
      // Use formData instead of body (required by the request-promise library)
      options.data = Object.assign(data, files);
      delete options.data;
    }

    return axios(options).catch((response: Object) => {
      throw response;
    });
  }
}
