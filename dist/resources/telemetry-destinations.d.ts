import { HttpClient, RequestOptions, APIPromise } from '../core/http.js';
import { Page } from '../core/pagination.js';
import type { CreateResourceMetadata, TelemetryDestination, TelemetryDestinationServiceListTelemetryDestinationsState, TelemetryDestinationSpec, TestTelemetryDestinationResponse, UpdateResourceMetadata } from '../types.js';
export interface TelemetryDestinationListParams {
    /**
     * The workspace whose destinations are listed.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    /**
     * Maximum number of results to return.
     */
    limit?: number;
    /**
     * Pagination cursor from previous response.
     */
    cursor?: string;
    /**
     * Filter expression (query param: prefix).
     */
    prefix?: string;
    /**
     * Free-form search query.
     */
    query?: string;
    /**
     * Return only destinations in this state. Unset returns enabled and
     *  disabled destinations; archived ones are returned only when asked for.
     */
    state?: TelemetryDestinationServiceListTelemetryDestinationsState;
    /**
     * Filters by metadata labels. Comma-separated key=value pairs,
     *  e.g. "env=prod,team=ai". A resource matches only if every pair
     *  matches exactly (AND semantics).
     */
    labels?: string;
    /**
     * Sort order for results (asc or desc by creation time).
     */
    sortOrder?: string;
    /**
     * When true, the `info` field on each returned destination is populated.
     */
    includeInfo?: boolean;
}
export interface TelemetryDestinationCreateParams {
    metadata: CreateResourceMetadata;
    spec: TelemetryDestinationSpec;
    /**
     * The workspace that will own the destination.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface TelemetryDestinationRetrieveParams {
    /**
     * The workspace the destination belongs to.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface TelemetryDestinationDeleteParams {
    /**
     * The workspace the destination belongs to.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface TelemetryDestinationUpdateParams {
    /**
     * The workspace the destination belongs to.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    metadata?: UpdateResourceMetadata;
    spec?: TelemetryDestinationSpec;
    /**
     * Fields to update.
     */
    updateMask?: string;
}
export interface TelemetryDestinationDisableParams {
    /**
     * The workspace the destination belongs to.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface TelemetryDestinationEnableParams {
    /**
     * The workspace the destination belongs to.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface TelemetryDestinationTestParams {
    /**
     * The configuration to test. It does not have to be saved: send the spec
     *  as it would be created or updated.
     */
    spec: TelemetryDestinationSpec;
    /**
     * The workspace whose secrets and trusted endpoints the test uses.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export declare class TelemetryDestinations {
    private readonly _client;
    constructor(_client: HttpClient);
    /**
     * List telemetry destinations
     *
     * @example
     * ```ts
     * const page = await client.telemetryDestinations.list();
     * for await (const item of page) {
     *   // auto-fetches every page
     * }
     * ```
     */
    list(params?: TelemetryDestinationListParams, options?: RequestOptions): Promise<Page<TelemetryDestination>>;
    /**
     * Create a telemetry destination
     *
     * @example
     * ```ts
     * const telemetryDestination = await client.telemetryDestinations.create({ metadata: { name: 'sample' }, spec: { tracesEndpoint: 'sample' } });
     * ```
     */
    create(params: TelemetryDestinationCreateParams, options?: RequestOptions): APIPromise<TelemetryDestination>;
    /**
     * Get a telemetry destination
     *
     * @example
     * ```ts
     * const telemetryDestination = await client.telemetryDestinations.retrieve('_123');
     * ```
     */
    retrieve(id: string, params?: TelemetryDestinationRetrieveParams, options?: RequestOptions): APIPromise<TelemetryDestination>;
    /**
     * Delete a telemetry destination
     *
     * @example
     * ```ts
     * const telemetryDestination = await client.telemetryDestinations.delete('_123');
     * ```
     */
    delete(id: string, params?: TelemetryDestinationDeleteParams, options?: RequestOptions): APIPromise<TelemetryDestination>;
    /**
     * Update a telemetry destination
     *
     * @example
     * ```ts
     * const telemetryDestination = await client.telemetryDestinations.update('_123');
     * ```
     */
    update(id: string, params?: TelemetryDestinationUpdateParams, options?: RequestOptions): APIPromise<TelemetryDestination>;
    /**
     * Disable a telemetry destination
     *
     * @example
     * ```ts
     * const telemetryDestination = await client.telemetryDestinations.disable('_123');
     * ```
     */
    disable(id: string, params?: TelemetryDestinationDisableParams, options?: RequestOptions): APIPromise<TelemetryDestination>;
    /**
     * Enable a telemetry destination
     *
     * @example
     * ```ts
     * const telemetryDestination = await client.telemetryDestinations.enable('_123');
     * ```
     */
    enable(id: string, params?: TelemetryDestinationEnableParams, options?: RequestOptions): APIPromise<TelemetryDestination>;
    /**
     * Test a telemetry destination
     *
     * @example
     * ```ts
     * const testTelemetryDestinationResponse = await client.telemetryDestinations.test({ spec: { tracesEndpoint: 'sample' } });
     * ```
     */
    test(params: TelemetryDestinationTestParams, options?: RequestOptions): APIPromise<TestTelemetryDestinationResponse>;
}
//# sourceMappingURL=telemetry-destinations.d.ts.map