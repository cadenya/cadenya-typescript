import { HttpClient, RequestOptions, APIPromise } from '../core/http.js';
import { Page } from '../core/pagination.js';
import type { Revision, RevisionDetail, RevisionServiceListRevisionsAction, RevisionServiceListRevisionsState, RevisionSnapshotParam } from '../types.js';
export interface RevisionListParams {
    /**
     * Workspace ID.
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
     * Return only revisions of this kind of resource, such as "agent". When
     *  unset, revisions of every kind the caller may read are returned.
     */
    resourceType?: string;
    /**
     * Return only revisions of this resource. Requires resource_type.
     */
    resourceId?: string;
    /**
     * Return only revisions made by this profile.
     */
    profileId?: string;
    /**
     * Return only revisions with this action.
     */
    action?: RevisionServiceListRevisionsAction;
    /**
     * Return only revisions in this state. Defaults to applied revisions.
     */
    state?: RevisionServiceListRevisionsState;
    /**
     * Return only revisions made at or after this time.
     */
    createdAfter?: string;
    /**
     * Return only revisions made before this time.
     */
    createdBefore?: string;
    /**
     * Return the revisions of this top-level resource and of everything under
     *  it: an agent's variations, skills, schedules and memory, or a tool set's
     *  tools, secrets and skills. Needs no resource_type.
     */
    ownerId?: string;
    /**
     * Sort order for results (asc or desc by creation time). Defaults to
     *  newest first.
     */
    sortOrder?: string;
}
export interface RevisionCreateParams {
    /**
     * ID of the resource the change is proposed for.
     */
    resourceId: string;
    /**
     * The resource as the author wants it to be. The member that is set names
     *  the kind of resource. Its name, external ID, labels and spec are what an
     *  approval writes; its ID, timestamps and lifecycle state are ignored.
     */
    snapshot: RevisionSnapshotParam;
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    /**
     * ID of the resource's parent, for a nested resource: the agent of an
     *  agent variation or skill, the tool set of a tool, the memory layer of an
     *  entry.
     */
    parentId?: string;
    /**
     * What the proposal changes and why, for whoever decides on it.
     */
    description?: string;
}
export interface RevisionRetrieveParams {
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    /**
     * Also return the resource as it stood before this revision, as
     *  base_snapshot, so one call holds both sides of a comparison.
     */
    includeBase?: boolean;
}
export interface RevisionApproveParams {
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    /**
     * Check whether the approval would succeed without changing anything. The
     *  response describes the revision that would be recorded; it is not stored.
     */
    validateOnly?: boolean;
}
export interface RevisionRejectParams {
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface RevisionRestoreParams {
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    /**
     * Check whether the restore would succeed without changing anything. The
     *  response describes the revision that would be recorded; it is not stored.
     */
    validateOnly?: boolean;
}
export declare class Revisions {
    private readonly _client;
    constructor(_client: HttpClient);
    /**
     * List revisions
     *
     * @example
     * ```ts
     * const page = await client.revisions.list();
     * for await (const item of page) {
     *   // auto-fetches every page
     * }
     * ```
     */
    list(params?: RevisionListParams, options?: RequestOptions): Promise<Page<Revision>>;
    /**
     * Propose a change
     *
     * @example
     * ```ts
     * const revisionDetail = await client.revisions.create({ resourceId: 'sample', snapshot: { agent: { metadata: { externalId: 'sample', labels: {  }, name: 'sample' }, spec: {  } }, type: 'agent' } });
     * ```
     */
    create(params: RevisionCreateParams, options?: RequestOptions): APIPromise<RevisionDetail>;
    /**
     * Get a revision by ID
     *
     * @example
     * ```ts
     * const revisionDetail = await client.revisions.retrieve('_123');
     * ```
     */
    retrieve(id: string, params?: RevisionRetrieveParams, options?: RequestOptions): APIPromise<RevisionDetail>;
    /**
     * Approve a proposed revision
     *
     * @example
     * ```ts
     * const revisionDetail = await client.revisions.approve('_123');
     * ```
     */
    approve(id: string, params?: RevisionApproveParams, options?: RequestOptions): APIPromise<RevisionDetail>;
    /**
     * Reject a proposed revision
     *
     * @example
     * ```ts
     * const revision = await client.revisions.reject('_123');
     * ```
     */
    reject(id: string, params?: RevisionRejectParams, options?: RequestOptions): APIPromise<Revision>;
    /**
     * Restore a revision
     *
     * @example
     * ```ts
     * const revisionDetail = await client.revisions.restore('_123');
     * ```
     */
    restore(id: string, params?: RevisionRestoreParams, options?: RequestOptions): APIPromise<RevisionDetail>;
}
//# sourceMappingURL=revisions.d.ts.map