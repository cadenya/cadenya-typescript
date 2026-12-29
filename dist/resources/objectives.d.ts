import { HttpClient, RequestOptions, APIPromise } from '../core/http.js';
import { Page } from '../core/pagination.js';
import { Stream } from '../core/sse.js';
import type { AgentVariationSpec_CompactionConfig, ClientTools, ContinueObjectiveResponse, CreateAndStreamObjectiveRequestSubAgentInheritance2, CreateAndStreamObjectiveRequest_Metadata, CreateAndStreamObjectiveResponse, CreateObjectiveRequestSubAgentInheritance2, CreateObjectiveRequest_Secret, CreateOperationMetadata, GetObjectiveDiagnosticsResponse, MemoryReference, Objective, ObjectiveContextWindow, ObjectiveElicitation, ObjectiveEpisodicConfigParam, ObjectiveEvent, ObjectiveFeedback, ObjectiveFeedbackData, ObjectiveQueuedAction, ObjectiveServiceListObjectiveElicitationsState, ObjectiveServiceListObjectiveQueuedActionsState, ObjectiveServiceListObjectiveToolCallsExecutionStatus, ObjectiveServiceListObjectiveToolCallsStatus, ObjectiveServiceListObjectivesState, ObjectiveSkill, ObjectiveSkillDetail, ObjectiveTool, ObjectiveToolCall, ObjectiveToolCallWithResult, RespondToObjectiveElicitationRequestAction2, SetToolCallContentRequest_ContentBlock, SubjectAssertion, TenantAssertion, TracingContext } from '../types.js';
export interface ObjectiveListParams {
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    /**
     * Maximum number of results to return
     */
    limit?: number;
    /**
     * Pagination cursor from previous response
     */
    cursor?: string;
    /**
     * Agent ID for filtering
     */
    agentId?: string;
    /**
     * Optional filters
     */
    parentObjectiveId?: string;
    /**
     * Filter by state
     */
    state?: ObjectiveServiceListObjectivesState;
    profileId?: string;
    /**
     * Sort order for results (asc or desc by creation time)
     */
    sortOrder?: string;
    /**
     * When set to true you may use more of your alloted API rate-limit
     */
    includeInfo?: boolean;
    /**
     * Filter to objectives produced by a specific AgentSchedule. Accepts
     *  canonical as_… form or external_id:<value> form.
     */
    agentScheduleId?: string;
    /**
     * Filters by metadata labels. Comma-separated key=value pairs,
     *  e.g. "env=prod,team=ai". A resource matches only if every pair
     *  matches exactly (AND semantics).
     */
    labels?: string;
    /**
     * Filter to objectives associated with a tenant. Accepts the canonical
     *  `tenant_…` form or the `external_id:<value>` form.
     */
    tenantId?: string;
    /**
     * Filter to objectives associated with a subject. Accepts the canonical
     *  `subj_…` form or the `external_id:<value>` form; the external_id form is
     *  scoped within a tenant and requires `tenant_id` to also be set.
     */
    subjectId?: string;
    /**
     * Filter to objectives whose conversation ran through a widget. Accepts
     *  the canonical `wgt_…` form or the `external_id:<value>` form.
     */
    widgetId?: string;
    /**
     * Filter to objectives created by a specific widget session.
     */
    widgetSessionId?: string;
}
export interface ObjectiveCreateParams {
    agentId: string;
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    /**
     * Optional explicit variation selection. Overrides the agent's variation_selection_mode.
     */
    variationId?: string;
    metadata?: CreateOperationMetadata;
    /**
     * Arbitrary data rendered into the selected variation's system_prompt_template
     *  (liquid) to produce the objective's system prompt. If the agent has a
     *  system_prompt_data_schema, this must satisfy it.
     */
    systemPromptData?: Record<string, unknown>;
    /**
     * Optional explicit first user message for the LLM chat history. When not set,
     *  the selected variation's first_user_message_template is rendered with
     *  first_user_message_data instead. If neither this field nor a
     *  first_user_message_template is present, the request is rejected with InvalidArgument.
     */
    firstUserMessage?: string;
    /**
     * Secrets that can be used in the headers for tool calls using the secret interpolation format.
     */
    secrets?: Array<CreateObjectiveRequest_Secret>;
    /**
     * Memory layers/entries layered over the baseline cascade inherited
     *  from the selected variation — element-level rules over inherited
     *  styles, in CSS terms.
     *
     *  Array order is resolution order: EARLIER elements are more specific
     *  and are consulted first. Entries pinned via memory_entry_id behave
     *  as single-entry layers at their position.
     *
     *  Layers whose scope matches the objective attach themselves and need
     *  no reference here.
     */
    memoryCascade?: Array<MemoryReference>;
    /**
     * Arbitrary data rendered into the selected variation's first_user_message_template
     *  (liquid) to produce the first user message. Separate from `system_prompt_data`,
     *  which renders the system prompt template.
     */
    firstUserMessageData?: Record<string, unknown>;
    /**
     * If the agent variation that is selected has episodic memory enabled, then this key is used to create/update a memory layer
     *  specific to the episodic memory. The layer may have a TTL configured by the variation.
     */
    episodicMemory?: ObjectiveEpisodicConfigParam;
    /**
     * Optional tenant assertion — the customer's org/company identifier for the
     *  end user this objective serves. Upserts the tenant record in the
     *  workspace and associates the objective with it.
     */
    tenant?: TenantAssertion;
    /**
     * Optional subject assertion — the person within the tenant this objective
     *  serves. Requires `tenant`; a subject asserted without a tenant is
     *  rejected with InvalidArgument.
     */
    subject?: SubjectAssertion;
    /**
     * Parameters forced onto this objective's tool calls. A pinned parameter
     *  is removed from the tool schema the LLM sees, and its value is always
     *  overwritten server-side with the pinned value — the model cannot choose
     *  a different value for it. By default a pinned key applies to every tool
     *  with a top-level parameter of the same name; a tool set's rules
     *  (ToolRule) can bind pinned keys to nested paths, differently named
     *  parameters, or a subset of tools.
     */
    pinnedParameters?: Record<string, string>;
    /**
     * Tools the caller defines and executes for this objective. Each
     *  definition is upserted into the agent's client tools tool set, and only
     *  the definitions listed here are loaded into this objective, always in
     *  its context window. A client tool replaces a variation tool with the
     *  same function name.
     */
    clientTools?: ClientTools;
    /**
     * Replaces the selected variation's system_prompt_template for this
     *  objective only. Rendered as Liquid with system_prompt_data (for example,
     *  {{ system_prompt_data.role }}), the same way the template is. Omitted
     *  means the variation's template is used. The agent's system_prompt_data_schema
     *  still applies. Requires the same scope as creating objectives.
     */
    systemPrompt?: string;
    /**
     * Whether the sub-agents this objective starts receive its
     *  pinned_parameters and system_prompt_data. Unset means none do.
     *
     *  A sub-agent that receives them gets a copy of pinned_parameters, and
     *  system_prompt_data merged over the data the model chose for it: where
     *  both set the same top-level key, this objective's value is used. The
     *  merged data must still satisfy the sub-agent's system_prompt_data_schema.
     *  first_user_message_data is never passed on.
     */
    subAgentInheritance?: CreateObjectiveRequestSubAgentInheritance2;
    /**
     * The caller's trace context. When the workspace exports telemetry, each
     *  iteration's trace links to the caller's span, so the objective can be
     *  found from the trace that started it. Trace headers on the request
     *  itself are ignored: pass the context here.
     */
    tracingContext?: TracingContext;
}
export interface ObjectiveRetrieveParams {
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface ObjectiveListContextWindowsParams {
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    /**
     * Maximum number of results to return
     */
    limit?: number;
    /**
     * Pagination cursor from previous response
     */
    cursor?: string;
    /**
     * When set to true you may use more of your alloted API rate-limit
     */
    includeInfo?: boolean;
    /**
     * Filters by metadata labels. Comma-separated key=value pairs,
     *  e.g. "env=prod,team=ai". A resource matches only if every pair
     *  matches exactly (AND semantics).
     */
    labels?: string;
}
export interface ObjectiveRetrieveDiagnosticsParams {
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface ObjectiveListElicitationsParams {
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    /**
     * Maximum number of results to return
     */
    limit?: number;
    /**
     * Pagination cursor from previous response
     */
    cursor?: string;
    /**
     * Filter by the tool call that is waiting on the elicitations
     */
    toolCallId?: string;
    /**
     * Filter by elicitation state. Useful for polling the elicitations that
     *  still need a response (OBJECTIVE_ELICITATION_STATE_PENDING).
     */
    state?: ObjectiveServiceListObjectiveElicitationsState;
}
export interface ObjectiveRetrieveElicitationParams {
    /**
     * The ID of the elicitation to retrieve
     */
    elicitationId: string;
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface ObjectiveRespondToElicitationParams {
    /**
     * The ID of the elicitation to respond to
     */
    elicitationId: string;
    /**
     * The responder's choice.
     */
    action: RespondToObjectiveElicitationRequestAction2;
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    /**
     * The input to submit. Required when action is ELICITATION_ACTION_ACCEPT
     *  and must match the elicitation's requested schema. Must be unset for any
     *  other action.
     */
    content?: Record<string, unknown>;
}
export interface ObjectiveListEventsParams {
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    /**
     * Maximum number of results to return
     */
    limit?: number;
    /**
     * Pagination cursor from previous response
     */
    cursor?: string;
    /**
     * Sort order for results (asc or desc by event sequence)
     */
    sortOrder?: string;
    /**
     * When set to true you may use more of your alloted API rate-limit
     */
    includeInfo?: boolean;
    /**
     * Optional context window ID to filter events by
     */
    windowId?: string;
    /**
     * Optional event ID to list from. Returns the events after it in
     *  sequence order (before it when sort_order is desc).
     */
    sinceEventId?: string;
    /**
     * Filters by metadata labels. Comma-separated key=value pairs,
     *  e.g. "env=prod,team=ai". A resource matches only if every pair
     *  matches exactly (AND semantics).
     */
    labels?: string;
    /**
     * Return only conversation events from the window and inclusive sequence
     *  cutoff used to produce this objective's judge feedback.
     */
    judgementFeedbackId?: string;
}
export interface ObjectiveStreamEventsParams {
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    /**
     * Also stream transient assistantMessageDelta and reasoningDelta events:
     *  text fragments as the model generates them, ahead of the durable
     *  assistantMessage and reasoning events. Off by default.
     */
    includeDeltas?: boolean;
}
export interface ObjectiveListFeedbackParams {
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    /**
     * Maximum number of results to return
     */
    limit?: number;
    /**
     * Pagination cursor from previous response
     */
    cursor?: string;
    /**
     * Filters by metadata labels. Comma-separated key=value pairs,
     *  e.g. "env=prod,team=ai". A resource matches only if every pair
     *  matches exactly (AND semantics).
     */
    labels?: string;
}
export interface ObjectiveCreateFeedbackParams {
    metadata: CreateOperationMetadata;
    data: ObjectiveFeedbackData;
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface ObjectiveListQueuedActionsParams {
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    /**
     * Maximum number of results to return
     */
    limit?: number;
    /**
     * Pagination cursor from previous response
     */
    cursor?: string;
    /**
     * Only return actions in this state. When unset, actions in every state are returned.
     */
    state?: ObjectiveServiceListObjectiveQueuedActionsState;
}
export interface ObjectiveRemoveQueuedActionParams {
    /**
     * The ID of the queued action to remove.
     */
    queuedActionId: string;
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface ObjectiveListSkillsParams {
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    /**
     * Maximum number of results to return
     */
    limit?: number;
    /**
     * Pagination cursor from previous response
     */
    cursor?: string;
}
export interface ObjectiveRetrieveSkillParams {
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface ObjectiveListToolCallsParams {
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    /**
     * Maximum number of results to return
     */
    limit?: number;
    /**
     * Pagination cursor from previous response
     */
    cursor?: string;
    /**
     * Filter by tool call status
     */
    status?: ObjectiveServiceListObjectiveToolCallsStatus;
    /**
     * When set to true you may use more of your alloted API rate-limit
     */
    includeInfo?: boolean;
    /**
     * Filter by tool call execution status. Useful for reverse-harness
     *  polling of bare tool calls waiting for externally supplied content
     *  (TOOL_CALL_EXECUTION_STATUS_WAITING_FOR_CONTENT).
     */
    executionStatus?: ObjectiveServiceListObjectiveToolCallsExecutionStatus;
    /**
     * Filters by metadata labels. Comma-separated key=value pairs,
     *  e.g. "env=prod,team=ai". A resource matches only if every pair
     *  matches exactly (AND semantics).
     */
    labels?: string;
}
export interface ObjectiveRetrieveToolCallParams {
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface ObjectiveApproveToolCallParams {
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface ObjectiveDenyToolCallParams {
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    /**
     * A memo to associate to the tool call denial. Use a memo to steer the LLM to a different decision or usage of the tool.
     */
    memo?: string;
}
export interface ObjectiveSetToolCallContentParams {
    /**
     * The content to set on the tool call. Mirrors
     *  ObjectiveToolCallResult.ContentBlock but writable: media blocks carry
     *  raw data on input where the result-side carries a signed url on output.
     */
    content: Array<SetToolCallContentRequest_ContentBlock>;
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface ObjectiveListToolsParams {
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    /**
     * Maximum number of results to return
     */
    limit?: number;
    /**
     * Pagination cursor from previous response
     */
    cursor?: string;
}
export interface ObjectiveCancelParams {
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    /**
     * Optional reason for cancellation
     */
    reason?: string;
}
export interface ObjectiveCompactParams {
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    /**
     * Optional compaction config override. When not set, uses the variation's compaction_config.
     */
    compactionConfig?: AgentVariationSpec_CompactionConfig;
}
export interface ObjectiveContinueParams {
    /**
     * The user message to send to the objective.
     */
    message: string;
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    /**
     * When false, the objective must be waiting and the message is sent immediately.
     *  When true, a waiting or idle objective still receives the message immediately; an
     *  objective whose agent loop is busy queues it instead, and the agent picks it
     *  up before its next assistant turn. Queued messages can be listed and removed
     *  until then.
     */
    enqueue?: boolean;
}
export interface ObjectiveInterruptParams {
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface ObjectiveCreateAndStreamParams {
    agentId: string;
    /**
     * Required here, though Create objective leaves it optional: the external
     *  ID inside it is the idempotency key that makes a retry of this request
     *  resume the objective instead of starting another.
     */
    metadata: CreateAndStreamObjectiveRequest_Metadata;
    /**
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    /**
     * Optional explicit variation selection. Overrides the agent's variation_selection_mode.
     */
    variationId?: string;
    /**
     * Arbitrary data rendered into the selected variation's system_prompt_template
     *  (liquid) to produce the objective's system prompt. If the agent has a
     *  system_prompt_data_schema, this must satisfy it.
     */
    systemPromptData?: Record<string, unknown>;
    /**
     * Optional explicit first user message for the LLM chat history. When not set,
     *  the selected variation's first_user_message_template is rendered with
     *  first_user_message_data instead. If neither this field nor a
     *  first_user_message_template is present, the request is rejected with InvalidArgument.
     */
    firstUserMessage?: string;
    /**
     * Secrets that can be used in the headers for tool calls using the secret interpolation format.
     */
    secrets?: Array<CreateObjectiveRequest_Secret>;
    /**
     * Memory layers/entries layered over the baseline cascade inherited
     *  from the selected variation — element-level rules over inherited
     *  styles, in CSS terms.
     *
     *  Array order is resolution order: EARLIER elements are more specific
     *  and are consulted first. Entries pinned via memory_entry_id behave
     *  as single-entry layers at their position.
     *
     *  System-managed layers (e.g., episodic) cannot be referenced here;
     *  they attach themselves automatically based on the episodic key.
     *
     *  Size cap: the TOTAL effective cascade (this field + the variation's
     *  memory layer assignments) must not exceed 10 entries. A request
     *  that would produce a larger cascade is rejected with
     *  InvalidArgument.
     */
    memoryCascade?: Array<MemoryReference>;
    /**
     * Arbitrary data rendered into the selected variation's first_user_message_template
     *  (liquid) to produce the first user message. Separate from `system_prompt_data`,
     *  which renders the system prompt template.
     */
    firstUserMessageData?: Record<string, unknown>;
    /**
     * If the agent variation that is selected has episodic memory enabled, then this key is used to create/update a memory layer
     *  specific to the episodic memory. The layer may have a TTL configured by the variation.
     */
    episodicMemory?: ObjectiveEpisodicConfigParam;
    /**
     * Optional tenant assertion — the customer's org/company identifier for the
     *  end user this objective serves. Upserts the tenant record in the
     *  workspace and associates the objective with it.
     */
    tenant?: TenantAssertion;
    /**
     * Optional subject assertion — the person within the tenant this objective
     *  serves. Requires `tenant`; a subject asserted without a tenant is
     *  rejected with InvalidArgument.
     */
    subject?: SubjectAssertion;
    /**
     * Parameters forced onto this objective's tool calls. A pinned parameter
     *  is removed from the tool schema the LLM sees, and its value is always
     *  overwritten server-side with the pinned value — the model cannot choose
     *  a different value for it. By default a pinned key applies to every tool
     *  with a top-level parameter of the same name; a tool set's rules
     *  (ToolRule) can bind pinned keys to nested paths, differently named
     *  parameters, or a subset of tools.
     */
    pinnedParameters?: Record<string, string>;
    /**
     * Tools the caller defines and executes for this objective. Each
     *  definition is upserted into the agent's client tools tool set, and only
     *  the definitions listed here are loaded into this objective, always in
     *  its context window. A client tool replaces a variation tool with the
     *  same function name.
     */
    clientTools?: ClientTools;
    /**
     * Replaces the selected variation's system_prompt_template for this
     *  objective only. Rendered as Liquid with system_prompt_data (for example,
     *  {{ system_prompt_data.role }}), the same way the template is. Omitted
     *  means the variation's template is used. The agent's system_prompt_data_schema
     *  still applies. Requires the same scope as creating objectives.
     */
    systemPrompt?: string;
    /**
     * Whether the sub-agents this objective starts receive its
     *  pinned_parameters and system_prompt_data. Unset means none do.
     *
     *  A sub-agent that receives them gets a copy of pinned_parameters, and
     *  system_prompt_data merged over the data the model chose for it: where
     *  both set the same top-level key, this objective's value is used. The
     *  merged data must still satisfy the sub-agent's system_prompt_data_schema.
     *  first_user_message_data is never passed on.
     */
    subAgentInheritance?: CreateAndStreamObjectiveRequestSubAgentInheritance2;
    /**
     * The caller's trace context. When the workspace exports telemetry, each
     *  iteration's trace links to the caller's span, so the objective can be
     *  found from the trace that started it. Trace headers on the request
     *  itself are ignored: pass the context here.
     */
    tracingContext?: TracingContext;
    /**
     * Also stream transient assistantMessageDelta and reasoningDelta events:
     *  text fragments as the model generates them, ahead of the durable
     *  assistantMessage and reasoning events. Off by default. Applies only to
     *  the stream, so Create objective has no equivalent field.
     */
    includeDeltas?: boolean;
}
export declare class Objectives {
    private readonly _client;
    constructor(_client: HttpClient);
    /**
     * List objectives
     *
     * @example
     * ```ts
     * const page = await client.objectives.list();
     * for await (const item of page) {
     *   // auto-fetches every page
     * }
     * ```
     */
    list(params?: ObjectiveListParams, options?: RequestOptions): Promise<Page<Objective>>;
    /**
     * Create a new objective
     *
     * @example
     * ```ts
     * const objective = await client.objectives.create({ agentId: 'sample' });
     * ```
     */
    create(params: ObjectiveCreateParams, options?: RequestOptions): APIPromise<Objective>;
    /**
     * Get an objective by ID
     *
     * @example
     * ```ts
     * const objective = await client.objectives.retrieve('_123');
     * ```
     */
    retrieve(id: string, params?: ObjectiveRetrieveParams, options?: RequestOptions): APIPromise<Objective>;
    /**
     * List objective context windows
     *
     * @example
     * ```ts
     * const page = await client.objectives.listContextWindows('objective_123');
     * for await (const item of page) {
     *   // auto-fetches every page
     * }
     * ```
     */
    listContextWindows(objectiveId: string, params?: ObjectiveListContextWindowsParams, options?: RequestOptions): Promise<Page<ObjectiveContextWindow>>;
    /**
     * Get objective context usage
     *
     * @example
     * ```ts
     * const getObjectiveDiagnosticsResponse = await client.objectives.retrieveDiagnostics('objective_123');
     * ```
     */
    retrieveDiagnostics(objectiveId: string, params?: ObjectiveRetrieveDiagnosticsParams, options?: RequestOptions): APIPromise<GetObjectiveDiagnosticsResponse>;
    /**
     * List objective elicitations
     *
     * @example
     * ```ts
     * const page = await client.objectives.listElicitations('objective_123');
     * for await (const item of page) {
     *   // auto-fetches every page
     * }
     * ```
     */
    listElicitations(objectiveId: string, params?: ObjectiveListElicitationsParams, options?: RequestOptions): Promise<Page<ObjectiveElicitation>>;
    /**
     * Get an objective elicitation by ID
     *
     * @example
     * ```ts
     * const objectiveElicitation = await client.objectives.retrieveElicitation('objective_123', { elicitationId: 'elicitation_123' });
     * ```
     */
    retrieveElicitation(objectiveId: string, params: ObjectiveRetrieveElicitationParams, options?: RequestOptions): APIPromise<ObjectiveElicitation>;
    /**
     * Respond to an elicitation
     *
     * @example
     * ```ts
     * const objectiveElicitation = await client.objectives.respondToElicitation('objective_123', { elicitationId: 'elicitation_123', action: 'ELICITATION_ACTION_ACCEPT' });
     * ```
     */
    respondToElicitation(objectiveId: string, params: ObjectiveRespondToElicitationParams, options?: RequestOptions): APIPromise<ObjectiveElicitation>;
    /**
     * List objective events
     *
     * @example
     * ```ts
     * const page = await client.objectives.listEvents('objective_123');
     * for await (const item of page) {
     *   // auto-fetches every page
     * }
     * ```
     */
    listEvents(objectiveId: string, params?: ObjectiveListEventsParams, options?: RequestOptions): Promise<Page<ObjectiveEvent>>;
    /**
     * Stream objective events
     *
     * @example
     * ```ts
     * const stream = await client.objectives.streamEvents('objective_123');
     * for await (const event of stream) {
     *   // typed event payloads; housekeeping frames are skipped
     * }
     * ```
     */
    streamEvents(objectiveId: string, params?: ObjectiveStreamEventsParams, options?: RequestOptions): Promise<Stream<ObjectiveEvent>>;
    /**
     * List feedback for an objective
     *
     * @example
     * ```ts
     * const page = await client.objectives.listFeedback('objective_123');
     * for await (const item of page) {
     *   // auto-fetches every page
     * }
     * ```
     */
    listFeedback(objectiveId: string, params?: ObjectiveListFeedbackParams, options?: RequestOptions): Promise<Page<ObjectiveFeedback>>;
    /**
     * Submit feedback for an objective
     *
     * @example
     * ```ts
     * const objectiveFeedback = await client.objectives.createFeedback('objective_123', { metadata: {  }, data: {  } });
     * ```
     */
    createFeedback(objectiveId: string, params: ObjectiveCreateFeedbackParams, options?: RequestOptions): APIPromise<ObjectiveFeedback>;
    /**
     * List objective queued actions
     *
     * @example
     * ```ts
     * const page = await client.objectives.listQueuedActions('objective_123');
     * for await (const item of page) {
     *   // auto-fetches every page
     * }
     * ```
     */
    listQueuedActions(objectiveId: string, params?: ObjectiveListQueuedActionsParams, options?: RequestOptions): Promise<Page<ObjectiveQueuedAction>>;
    /**
     * Remove a queued action
     *
     * @example
     * ```ts
     * const objectiveQueuedAction = await client.objectives.removeQueuedAction('objective_123', { queuedActionId: 'queued_action_123' });
     * ```
     */
    removeQueuedAction(objectiveId: string, params: ObjectiveRemoveQueuedActionParams, options?: RequestOptions): APIPromise<ObjectiveQueuedAction>;
    /**
     * List objective skills
     *
     * @example
     * ```ts
     * const page = await client.objectives.listSkills('objective_123');
     * for await (const item of page) {
     *   // auto-fetches every page
     * }
     * ```
     */
    listSkills(objectiveId: string, params?: ObjectiveListSkillsParams, options?: RequestOptions): Promise<Page<ObjectiveSkill>>;
    /**
     * Get an objective skill
     *
     * @example
     * ```ts
     * const objectiveSkillDetail = await client.objectives.retrieveSkill('objective_123', 'skill_123');
     * ```
     */
    retrieveSkill(objectiveId: string, skillId: string, params?: ObjectiveRetrieveSkillParams, options?: RequestOptions): APIPromise<ObjectiveSkillDetail>;
    /**
     * List objective tool calls
     *
     * @example
     * ```ts
     * const page = await client.objectives.listToolCalls('objective_123');
     * for await (const item of page) {
     *   // auto-fetches every page
     * }
     * ```
     */
    listToolCalls(objectiveId: string, params?: ObjectiveListToolCallsParams, options?: RequestOptions): Promise<Page<ObjectiveToolCall>>;
    /**
     * Get an objective tool call by ID
     *
     * @example
     * ```ts
     * const objectiveToolCallWithResult = await client.objectives.retrieveToolCall('objective_123', 'tool_call_123');
     * ```
     */
    retrieveToolCall(objectiveId: string, toolCallId: string, params?: ObjectiveRetrieveToolCallParams, options?: RequestOptions): APIPromise<ObjectiveToolCallWithResult>;
    /**
     * Approve a tool call
     *
     * @example
     * ```ts
     * const objectiveToolCall = await client.objectives.approveToolCall('objective_123', 'tool_call_123');
     * ```
     */
    approveToolCall(objectiveId: string, toolCallId: string, params?: ObjectiveApproveToolCallParams, options?: RequestOptions): APIPromise<ObjectiveToolCall>;
    /**
     * Deny a tool call
     *
     * @example
     * ```ts
     * const objectiveToolCall = await client.objectives.denyToolCall('objective_123', 'tool_call_123');
     * ```
     */
    denyToolCall(objectiveId: string, toolCallId: string, params?: ObjectiveDenyToolCallParams, options?: RequestOptions): APIPromise<ObjectiveToolCall>;
    /**
     * Set a bare tool call's content
     *
     * @example
     * ```ts
     * const objectiveToolCall = await client.objectives.setToolCallContent('objective_123', 'tool_call_123', { content: [{ text: { text: 'sample' }, type: 'text' }] });
     * ```
     */
    setToolCallContent(objectiveId: string, toolCallId: string, params: ObjectiveSetToolCallContentParams, options?: RequestOptions): APIPromise<ObjectiveToolCall>;
    /**
     * List objective tools
     *
     * @example
     * ```ts
     * const page = await client.objectives.listTools('objective_123');
     * for await (const item of page) {
     *   // auto-fetches every page
     * }
     * ```
     */
    listTools(objectiveId: string, params?: ObjectiveListToolsParams, options?: RequestOptions): Promise<Page<ObjectiveTool>>;
    /**
     * Cancel an objective
     *
     * @example
     * ```ts
     * const objective = await client.objectives.cancel('objective_123');
     * ```
     */
    cancel(objectiveId: string, params?: ObjectiveCancelParams, options?: RequestOptions): APIPromise<Objective>;
    /**
     * Compact an objective
     *
     * @example
     * ```ts
     * const objectiveQueuedAction = await client.objectives.compact('objective_123');
     * ```
     */
    compact(objectiveId: string, params?: ObjectiveCompactParams, options?: RequestOptions): APIPromise<ObjectiveQueuedAction>;
    /**
     * Continue an objective
     *
     * @example
     * ```ts
     * const continueObjectiveResponse = await client.objectives.continue('objective_123', { message: 'sample' });
     * ```
     */
    continue(objectiveId: string, params: ObjectiveContinueParams, options?: RequestOptions): APIPromise<ContinueObjectiveResponse>;
    /**
     * Interrupt an objective
     *
     * @example
     * ```ts
     * const objectiveEvent = await client.objectives.interrupt('objective_123');
     * ```
     */
    interrupt(objectiveId: string, params?: ObjectiveInterruptParams, options?: RequestOptions): APIPromise<ObjectiveEvent>;
    /**
     * Create an objective and stream its events
     *
     * @example
     * ```ts
     * const stream = await client.objectives.createAndStream({ agentId: 'sample', metadata: { externalId: 'sample' } });
     * for await (const event of stream) {
     *   // typed event payloads; housekeeping frames are skipped
     * }
     * ```
     */
    createAndStream(params: ObjectiveCreateAndStreamParams, options?: RequestOptions): Promise<Stream<CreateAndStreamObjectiveResponse>>;
}
//# sourceMappingURL=objectives.d.ts.map