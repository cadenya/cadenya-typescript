import { HttpClient, RequestOptions, APIPromise } from '../core/http.js';
import { Page } from '../core/pagination.js';
import type { AgentJudge, AgentJudgeSpec, CreateResourceMetadata, RunAgentJudgeResponse, UpdateResourceMetadata } from '../types.js';
export interface AgentJudgeListParams {
    agentId: string;
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    limit?: number;
    cursor?: string;
    query?: string;
    labels?: string;
    includeArchived?: boolean;
    sortOrder?: string;
}
export interface AgentJudgeCreateParams {
    agentId: string;
    metadata: CreateResourceMetadata;
    spec: AgentJudgeSpec;
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface AgentJudgeRetrieveParams {
    agentId: string;
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface AgentJudgeUpdateParams {
    agentId: string;
    /**
     * Replace metadata fields or complete trigger, rubric and modelConfigs sections.
     */
    updateMask: string;
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    metadata?: UpdateResourceMetadata;
    spec?: AgentJudgeSpec;
}
export interface AgentJudgeRunParams {
    agentId: string;
    objectiveId: string;
    /**
     * Reuse for retries of one manual judgement.
     */
    requestId: string;
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface AgentJudgeArchiveParams {
    agentId: string;
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface AgentJudgeDisableParams {
    agentId: string;
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface AgentJudgeEnableParams {
    agentId: string;
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export declare class AgentJudges {
    private readonly _client;
    constructor(_client: HttpClient);
    /**
     * List agent judges
     *
     * @example
     * ```ts
     * const page = await client.agents.judges.list({ agentId: 'agent_123' });
     * for await (const item of page) {
     *   // auto-fetches every page
     * }
     * ```
     */
    list(params: AgentJudgeListParams, options?: RequestOptions): Promise<Page<AgentJudge>>;
    /**
     * Create an agent judge
     *
     * @example
     * ```ts
     * const agentJudge = await client.agents.judges.create({ agentId: 'agent_123', metadata: { name: 'sample' }, spec: { modelConfigs: [{ modelId: 'sample' }], rubric: { criterion: 'sample', flagBelow: 1, levels: [{ description: 'sample', name: 'sample' }] }, trigger: { type: 'TYPE_MANUAL' } } });
     * ```
     */
    create(params: AgentJudgeCreateParams, options?: RequestOptions): APIPromise<AgentJudge>;
    /**
     * Get an agent judge
     *
     * @example
     * ```ts
     * const agentJudge = await client.agents.judges.retrieve('_123', { agentId: 'agent_123' });
     * ```
     */
    retrieve(id: string, params: AgentJudgeRetrieveParams, options?: RequestOptions): APIPromise<AgentJudge>;
    /**
     * Update an agent judge
     *
     * @example
     * ```ts
     * const agentJudge = await client.agents.judges.update('_123', { agentId: 'agent_123', updateMask: 'sample' });
     * ```
     */
    update(id: string, params: AgentJudgeUpdateParams, options?: RequestOptions): APIPromise<AgentJudge>;
    /**
     * Run an enabled judge on an objective
     *
     * @example
     * ```ts
     * const runAgentJudgeResponse = await client.agents.judges.run('_123', { agentId: 'agent_123', objectiveId: 'sample', requestId: 'sample' });
     * ```
     */
    run(id: string, params: AgentJudgeRunParams, options?: RequestOptions): APIPromise<RunAgentJudgeResponse>;
    /**
     * Archive an agent judge
     *
     * @example
     * ```ts
     * const agentJudge = await client.agents.judges.archive('_123', { agentId: 'agent_123' });
     * ```
     */
    archive(id: string, params: AgentJudgeArchiveParams, options?: RequestOptions): APIPromise<AgentJudge>;
    /**
     * Disable an agent judge
     *
     * @example
     * ```ts
     * const agentJudge = await client.agents.judges.disable('_123', { agentId: 'agent_123' });
     * ```
     */
    disable(id: string, params: AgentJudgeDisableParams, options?: RequestOptions): APIPromise<AgentJudge>;
    /**
     * Enable an agent judge
     *
     * @example
     * ```ts
     * const agentJudge = await client.agents.judges.enable('_123', { agentId: 'agent_123' });
     * ```
     */
    enable(id: string, params: AgentJudgeEnableParams, options?: RequestOptions): APIPromise<AgentJudge>;
}
//# sourceMappingURL=agent-judges.d.ts.map