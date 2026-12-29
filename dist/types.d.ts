/**
 * AIProviderConfig holds non-secret, provider-specific settings. The set case
 *  must correspond to AIProviderKeySpec.provider. Providers with no settings
 *  (Anthropic, Gemini) simply leave this unset. The endpoint of a named provider
 *  is fixed and intentionally not overridable here; use the OpenAI-compatible
 *  provider to target a custom endpoint.
 */
export type AIProviderConfig = AIProviderConfig_Openrouter | AIProviderConfig_Openai | AIProviderConfig_OpenaiCompatible | AIProviderConfig_Vertex | AIProviderConfig_Bedrock;
/**
 * AIProviderCredential is the secret material used to authenticate with a
 *  provider. The set case must correspond to AIProviderKeySpec.provider. The
 *  server classifies and encrypts sensitive fields at rest and never returns
 *  secret values on reads.
 */
export type AIProviderCredential = AIProviderCredential_ApiKey | AIProviderCredential_Headers | AIProviderCredential_GoogleServiceAccount | AIProviderCredential_AwsAccessKey;
/**
 * AIProviderCredentialFieldStatus is the safe read representation of one
 *  credential field. Value is populated only when sensitive is false.
 */
export interface AIProviderCredentialFieldStatus {
    name?: string;
    sensitive?: boolean;
    configured?: boolean;
    value?: string;
}
/**
 * AIProviderCredentialPatch changes selected fields of the current credential.
 *  Omitted values are retained and clear_fields explicitly removes optional
 *  fields. Changing type replaces the credential and requires all mandatory
 *  fields for the new type.
 */
export interface AIProviderCredentialPatch {
    credentials?: AIProviderCredential;
    clearFields?: Array<string>;
}
/**
 * AIProviderCredentialStatus describes the stored authentication method and
 *  its fields without returning secret material.
 */
export interface AIProviderCredentialStatus {
    type?: string;
    fields?: Array<AIProviderCredentialFieldStatus>;
}
/**
 * AIProviderKey is a credential for an AI provider, scoped to a workspace.
 *  Most keys are customer-provided (BYOK); Cadenya also provisions promotional
 *  keys (see AIProviderKeyInfo.is_promotional), which cannot be modified or
 *  deleted by account administrators. The secret value is never returned in
 *  responses.
 */
export interface AIProviderKey {
    metadata: ResourceMetadata;
    spec: AIProviderKeySpec;
    /**
     * Server-populated info (e.g. how many models route through this key).
     *  Populated on reads when requested; see ListAIProviderKeysRequest.include_info.
     */
    info?: AIProviderKeyInfo;
}
/**
 * How models on this key are maintained; see ModelManagement.
 */
export type AiProviderKeyInfoModelManagement = 'MODEL_MANAGEMENT_UNSPECIFIED' | 'MODEL_MANAGEMENT_CADENYA' | 'MODEL_MANAGEMENT_SYNCED' | 'MODEL_MANAGEMENT_CUSTOMIZABLE' | 'MODEL_MANAGEMENT_MANUAL';
/**
 * AIProviderKeyInfo carries server-derived, read-only details about a key, for
 *  AI provider management UIs.
 */
export interface AIProviderKeyInfo {
    /**
     * Number of enabled models provisioned on this key.
     */
    enabledModelCount: number;
    /**
     * Number of disabled models provisioned on this key.
     */
    disabledModelCount: number;
    /**
     * Cadenya includes promotional keys (one for onboarding, and potentially more in the future).
     *  These are not added or maintained by account administrators.
     */
    isPromotional: boolean;
    /**
     * Safe-to-display credential state. Secret values are never populated;
     *  configured reports whether a value is present without revealing it.
     */
    credentialStatus?: AIProviderCredentialStatus;
    /**
     * How models on this key are maintained; see ModelManagement.
     */
    modelManagement: AiProviderKeyInfoModelManagement;
}
/**
 * The AI provider this key authenticates against.
 */
export type AiProviderKeySpecProvider = 'AI_PROVIDER_UNSPECIFIED' | 'AI_PROVIDER_OPENROUTER' | 'AI_PROVIDER_OPENAI' | 'AI_PROVIDER_ANTHROPIC' | 'AI_PROVIDER_GEMINI' | 'AI_PROVIDER_OPENAI_COMPATIBLE' | 'AI_PROVIDER_VERTEX' | 'AI_PROVIDER_BEDROCK' | 'AI_PROVIDER_DEMO';
export interface AIProviderKeySpec {
    /**
     * The AI provider this key authenticates against.
     */
    provider?: AiProviderKeySpecProvider;
    /**
     * The provider credential. Accepted on create/update; never populated in
     *  responses (the server returns an empty value to avoid leaking the secret).
     */
    credentials?: AIProviderCredential;
    /**
     * Non-secret, provider-specific settings (OpenAI org/project, OpenRouter
     *  region, OpenAI-compatible base URL, Vertex project/location, or Bedrock
     *  Region). The set case must correspond to `provider`. Returned on reads.
     *  Optional for providers that have usable defaults.
     */
    config?: AIProviderConfig;
}
/**
 * The current lifecycle state of the API key. Output only. Keys are
 *  created STATE_ENABLED; use the :disable and :enable actions to
 *  transition between states.
 */
export type ApiKeyState = 'STATE_UNSPECIFIED' | 'STATE_ENABLED' | 'STATE_DISABLED';
/**
 * An API key. Keys belong to the account and are managed by account
 *  administrators. A key reaches the workspaces it is assigned to, or every
 *  workspace (present and future) when all_workspaces is set. Its scopes are
 *  the same in every workspace it reaches.
 */
export interface APIKey {
    metadata: AccountResourceMetadata;
    spec: APIKeySpec;
    info?: APIKeyInfo;
    /**
     * The current lifecycle state of the API key. Output only. Keys are
     *  created STATE_ENABLED; use the :disable and :enable actions to
     *  transition between states.
     */
    state: ApiKeyState;
}
export interface APIKeyInfo {
    /**
     * The profile that created the key.
     */
    createdBy?: Profile;
    /**
     * The workspaces the key can currently reach, with their names.
     */
    workspaces?: Array<AccountResourceMetadata>;
}
/**
 * Configuration for an API key.
 */
export interface APIKeySpec {
    /**
     * The bearer token used to authenticate as this API key. Returned only on
     *  creation and rotation; subsequent reads omit this field.
     */
    token: string;
    /**
     * Free-form description of what this API key is used for.
     */
    description?: string;
    /**
     * Scopes granted to this key. Each entry is a colon-separated
     *  resource:verb string (e.g. "objectives:manage").
     *
     *  Resources: agents, objectives, tools, memory, api_keys, workspaces,
     *  widgets, widget_sessions, tenants, endpoints (trusted endpoints),
     *  secrets, account.
     *  Verbs: read and manage, where manage implies read — a stored scope set
     *  is normalized to drop "x:read" when "x:manage" is present. The secrets
     *  and account resources support only manage. "*" is an explicit
     *  full-access grant.
     *
     *  api_keys also has the verb admin ("api_keys:admin"), which implies
     *  manage. It is required to create or change a key that reaches every
     *  workspace, and to manage keys created by other members; without it a
     *  caller manages only its own keys.
     *
     *  Some scopes depend on another: "tools:manage" cannot be granted
     *  without "secrets:manage", because tool set headers and base URLs
     *  resolve workspace secrets ({{ secrets.NAME }}) before the source is
     *  validated, synced, or called. A set that holds a scope without its
     *  dependency is rejected as invalid.
     *
     *  Scopes are deny-by-default: a key with an empty list can call only
     *  scope-free endpoints. Full access is always an explicit "*" grant.
     */
    permissions?: Array<string>;
    /**
     * When true the key reaches every workspace in the account, including
     *  workspaces created later, and workspace_assignments is ignored on
     *  requests. Reads then list every workspace the key currently reaches.
     */
    allWorkspaces: boolean;
    /**
     * Complete set of workspaces the key is assigned to. Order has no meaning
     *  and duplicates are collapsed. On create, at least one assignment is
     *  required unless all_workspaces is set. On update, selecting
     *  spec.workspace_assignments in update_mask replaces the entire set. Use
     *  the :addWorkspace and :removeWorkspace actions to change one workspace.
     */
    workspaceAssignments: Array<APIKeyWorkspaceAssignment>;
    /**
     * True for the account's default key, created at signup with the external
     *  ID "default" and all_workspaces. Retrieve it with
     *  /v1/account/api_keys/external_id:default; a NotFound response means it
     *  was deleted. Output only.
     */
    default: boolean;
}
/**
 * A workspace an API key is assigned to. The same shape is accepted in a spec
 *  and returned on reads.
 */
export interface APIKeyWorkspaceAssignment {
    /**
     * Canonical workspace ID, or the `external_id:<value>` form.
     */
    workspaceId: string;
}
/**
 * An account, the top-level organizational unit. Contains workspaces and
 *  account-wide settings such as the webhook signing secret.
 */
export interface Account {
    metadata: AccountResourceMetadata;
    spec: AccountSpec;
    info: AccountInfo;
}
/**
 * Server-populated information about the account.
 */
export interface AccountInfo {
    /**
     * The generated secret that will sign all webhooks that are sent to your configured Webhook URL.
     *  Formatted as "wh_asdf1234" per the https://www.standardwebhooks.com/ format.
     */
    webhookEventsHmacSecret: string;
    /**
     * The challenge token Cadenya sends in the X-Cadenya-Challenge-Token header
     *  on every MCP tools/list request. Server implementations can accept a valid
     *  challenge token in place of per-user auth when listing tools, while still
     *  requiring real auth on tools/call. Rotate with RotateChallengeToken; update
     *  any servers validating the token before rotating.
     */
    challengeToken: string;
    /**
     * The issuer (`iss` claim) of the JWTs Cadenya signs on requests it makes
     *  for this account, such as fetching a remote secret. Verify it exactly.
     */
    signingIssuer: string;
    /**
     * The URL of the JSON Web Key Set holding the public keys that verify those
     *  JWTs. Select the key by the token's `kid` header.
     */
    jwksUrl: string;
}
/**
 * AccountResourceMetadata is used to represent a resource that is associated to an account but not to a workspace.
 */
export interface AccountResourceMetadata {
    /**
     * Unique identifier for the resource (prefixed ULID, e.g., "apikey_01HXK...")
     */
    id: string;
    /**
     * Account this resource belongs to for multi-tenant isolation (prefixed ULID)
     */
    accountId: string;
    /**
     * Human-readable name for the resource (e.g., "Customer Support Agent", "Email Tool")
     *  Required for resources that users interact with directly
     */
    name: string;
    /**
     * External ID for the resource (e.g., a workflow ID from an external system)
     */
    externalId: string;
    /**
     * Key-value pairs for categorization and filtering. Values are 0-63
     *  alphanumeric characters with "-", "_", or "." allowed between; keys
     *  follow the same shape and additionally accept an optional DNS-subdomain
     *  prefix (e.g. "cadenya.com/") of at most 253 characters.
     *  Examples: {"environment": "production", "team": "platform", "version": "v2"}
     */
    labels: Record<string, string>;
    profileId: string;
    createdAt?: string;
}
/**
 * Configuration for an account.
 */
export interface AccountSpec {
    description: string;
    domain: string;
    billingEmail: string;
    workspaces: Array<Workspace>;
}
/**
 * Activate an inactive pool.
 */
export interface ActivateAgentPoolRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * AgentPool ID. Accepts the canonical `apool_…` form or the `external_id:<value>` form.
     */
    id?: string;
}
export interface AddAPIKeyWorkspaceRequest {
    /**
     * The API key to assign the workspace to. Accepts the canonical `apikey_…` form or the `external_id:<value>` form.
     */
    id?: string;
    /**
     * The workspace to assign. Accepts the canonical ID or the
     *  `external_id:<value>` form.
     */
    workspaceId: string;
}
/**
 * Attach a single tool, tool set, sub-agent, or agent pool to a variation. Exactly one
 *  of the target fields must be set; the assignment kind is inferred from the
 *  populated field. Adding an existing target returns AlreadyExists.
 *  All targets must be in the variation's workspace and eligible for assignment.
 */
export type AddAgentVariationAssignmentRequest = AddAgentVariationAssignmentRequest_ToolId | AddAgentVariationAssignmentRequest_ToolSetId | AddAgentVariationAssignmentRequest_SubAgentId | AddAgentVariationAssignmentRequest_AgentPoolId;
/**
 * How the skill runs on this variation. Unset means inline.
 */
export type AddAgentVariationSkillRequestExecution = 'SKILL_EXECUTION_UNSPECIFIED' | 'SKILL_EXECUTION_INLINE' | 'SKILL_EXECUTION_SUB_AGENT';
/**
 * Assign a skill of the variation's agent to the variation. Use
 *  UpdateAgentVariationSkill to change how an assigned skill runs. Rejected
 *  when:
 *    - the skill belongs to another agent (InvalidArgument)
 *    - the skill is already assigned, or the variation already assigns a skill
 *      with the same key (AlreadyExists)
 *    - the variation is already at the 32-skill cap (FailedPrecondition)
 */
export interface AddAgentVariationSkillRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Agent ID. Accepts the canonical `agent_…` form or the `external_id:<value>` form.
     */
    agentId?: string;
    /**
     * Variation ID. Accepts the canonical `agentvar_…` form or the `external_id:<value>` form.
     */
    variationId?: string;
    /**
     * Skill to assign. Accepts the canonical `agentskill_…` form or the `external_id:<value>` form.
     */
    skillId: string;
    /**
     * How the skill runs on this variation. Unset means inline.
     */
    execution?: AddAgentVariationSkillRequestExecution;
}
/**
 * AddWorkspaceMemberRequest grants a profile access to a workspace. Provide
 *  exactly one of profile_id (an existing account profile) or email. When email
 *  is given, the backend resolves it to an existing account profile or invites a
 *  new one before linking it to the workspace via an actor.
 */
export interface AddWorkspaceMemberRequest {
    /**
     * The workspace to add the member to (path).
     */
    workspaceId?: string;
    /**
     * An existing account profile to add. Mutually exclusive with email.
     */
    profileId?: string;
    /**
     * Email address to add (resolve-or-invite). Mutually exclusive with profile_id.
     */
    email?: string;
}
/**
 * The current lifecycle state of the agent. Output only. Agents are created
 *  in STATE_DRAFT; use the :publish, :unpublish, :archive, and :unarchive
 *  actions to transition between states.
 */
export type AgentState = 'STATE_UNSPECIFIED' | 'STATE_DRAFT' | 'STATE_PUBLISHED' | 'STATE_ARCHIVED';
/**
 * Agent resource
 */
export interface Agent {
    /**
     * Resource metadata
     */
    metadata: ResourceMetadata;
    /**
     * Agent specification
     */
    spec: AgentSpec;
    /**
     * Agent information
     */
    info: AgentInfo;
    /**
     * The current lifecycle state of the agent. Output only. Agents are created
     *  in STATE_DRAFT; use the :publish, :unpublish, :archive, and :unarchive
     *  actions to transition between states.
     */
    state: AgentState;
}
/**
 * AgentInfo contains simple information about an agent for display or quick reference
 */
export interface AgentInfo {
    variationCount: number;
    createdBy?: Profile;
}
export type AgentJudgeState = 'STATE_UNSPECIFIED' | 'STATE_DISABLED' | 'STATE_ENABLED' | 'STATE_ARCHIVED';
export interface AgentJudge {
    metadata: ResourceMetadata;
    spec: AgentJudgeSpec;
    info: AgentJudgeInfo;
    state: AgentJudgeState;
}
export interface AgentJudgeInfo {
    agentId: string;
    models: Array<ResourceMetadata>;
}
export interface AgentJudgeRubric {
    criterion: string;
    notApplicable?: string;
    levels: Array<AgentJudgeRubric_Level>;
    flagBelow: number;
}
export interface AgentJudgeRubric_Level {
    name: string;
    description: string;
}
export interface AgentJudgeSpec {
    trigger: AgentJudgeTrigger;
    rubric: AgentJudgeRubric;
    modelConfigs: Array<AgentVariationSpec_ModelConfig>;
}
export type AgentJudgeTriggerType = 'TYPE_UNSPECIFIED' | 'TYPE_MANUAL' | 'TYPE_IDLE';
export interface AgentJudgeTrigger {
    type: AgentJudgeTriggerType;
    samplingPercentage?: number;
    /**
     * Automatic runs only. Defaults to one per judge and source objective.
     */
    maxJudgementsPerObjective?: number;
}
/**
 * Output only. Pools are created INACTIVE. Use :activate, :deactivate,
 *  :archive, and :unarchive to transition states. Unarchive returns INACTIVE.
 */
export type AgentPoolState = 'AGENT_POOL_STATE_UNSPECIFIED' | 'AGENT_POOL_STATE_ACTIVE' | 'AGENT_POOL_STATE_INACTIVE' | 'AGENT_POOL_STATE_ARCHIVED';
/**
 * A workspace-scoped group of agents. When assigned to a variation, the pool
 *  exposes one callable target that routes a request to a member agent.
 *  Pool membership references agents; variation assignments reference the pool.
 */
export interface AgentPool {
    metadata: ResourceMetadata;
    spec: AgentPoolSpec;
    /**
     * Details the server derives. Output only.
     */
    info?: AgentPoolInfo;
    /**
     * Output only. Pools are created INACTIVE. Use :activate, :deactivate,
     *  :archive, and :unarchive to transition states. Unarchive returns INACTIVE.
     */
    state: AgentPoolState;
}
/**
 * A member of a pool, identified by its agent ID. This is distinct from a
 *  VariationAssignment, which attaches the entire pool to a variation.
 */
export interface AgentPoolAssignment {
    /**
     * Canonical ID of an agent in the pool's workspace.
     */
    agentId: string;
}
/**
 * AgentPoolInfo represents the information of an agent pool.
 */
export interface AgentPoolInfo {
    /**
     * Number of member agents in spec.assignments.
     */
    assignedAgents: number;
    createdBy: Profile;
}
/**
 * AgentPoolSpec describes the pool's purpose, membership, input schema, and routing instructions.
 */
export interface AgentPoolSpec {
    /**
     * Describes when a calling agent should use this pool.
     */
    description: string;
    /**
     * JSON Schema defining the input arguments for this pool's callable tool.
     *  When the pool is assigned to an agent variation, this schema tells the LLM
     *  what arguments to supply. The supplied arguments provide the context used
     *  to route the request to an agent in the pool.
     */
    state?: Record<string, unknown>;
    /**
     * Complete set of member agents, all in the pool's workspace. At least one
     *  member is required. Order has no meaning; duplicate agent IDs are invalid.
     */
    assignments: Array<AgentPoolAssignment>;
    /**
     * Instructions for routing requests to an agent in the pool.
     *  If empty, defaults to "Which agent is best suited to handle this request?".
     */
    instructions?: string;
}
/**
 * Partial input for UpdateAgentPool. The server applies update_mask, then
 *  validates the resulting AgentPoolSpec before persisting any changes.
 */
export interface AgentPoolUpdateSpec {
    /**
     * Omit to leave unchanged, unless the mask selects this field or all of spec.
     */
    description?: string;
    /**
     * JSON Schema for the pool's callable input arguments. Update through
     *  spec.state in the update mask.
     */
    state?: Record<string, unknown>;
    /**
     * Replacement membership. A selected empty list is invalid because a pool
     *  must retain at least one member. Unselected fields remain unchanged.
     */
    assignments?: Array<AgentPoolAssignment>;
    /**
     * Routing instructions to update through spec.instructions in the update
     *  mask. Selecting this field with an empty value restores the default question.
     */
    instructions?: string;
}
/**
 * The current lifecycle state of the schedule. Output only. Schedules are
 *  created STATE_ACTIVE; use the :pause, :resume, and :archive actions to
 *  transition between states.
 */
export type AgentScheduleState = 'STATE_UNSPECIFIED' | 'STATE_ACTIVE' | 'STATE_PAUSED' | 'STATE_ARCHIVED';
/**
 * AgentSchedule resource — a recurring trigger attached to an agent that
 *  creates objectives on its cadence.
 */
export interface AgentSchedule {
    metadata: ResourceMetadata;
    spec: AgentScheduleSpec;
    /**
     * Details the server derives. Output only.
     */
    info: AgentScheduleInfo;
    /**
     * The current lifecycle state of the schedule. Output only. Schedules are
     *  created STATE_ACTIVE; use the :pause, :resume, and :archive actions to
     *  transition between states.
     */
    state: AgentScheduleState;
}
/**
 * AgentScheduleInfo provides read-only runtime data about a schedule.
 */
export interface AgentScheduleInfo {
    /**
     * When the schedule will next fire. Computed from the spec; absent when
     *  the schedule is STATE_PAUSED/STATE_ARCHIVED or has no future fire times.
     */
    nextFireAt?: string;
    /**
     * When the schedule last fired (regardless of objective outcome).
     */
    lastFireAt?: string;
    /**
     * ID of the most recent objective the schedule created.
     */
    lastObjectiveId?: string;
    /**
     * When the schedule most recently skipped a fire (SKIP policy + prior in flight).
     */
    lastSkippedAt?: string;
    /**
     * Reason for the most recent skip (e.g. "previous objective still running").
     */
    lastSkipReason?: string;
    /**
     * Lifetime count of objectives created by this schedule.
     */
    totalFires: number;
    createdBy?: Profile;
}
/**
 * What to do when the previous run is still in flight. Defaults to SKIP.
 */
export type AgentScheduleSpecOverlapPolicy = 'OVERLAP_POLICY_UNSPECIFIED' | 'OVERLAP_POLICY_ALLOW' | 'OVERLAP_POLICY_SKIP';
/**
 * AgentScheduleSpec is the user-provided configuration for a schedule.
 */
export interface AgentScheduleSpec {
    /**
     * When to fire. Required.
     */
    schedule: AgentScheduleSpec_Schedule;
    /**
     * What to do when the previous run is still in flight. Defaults to SKIP.
     */
    overlapPolicy?: AgentScheduleSpecOverlapPolicy;
    /**
     * Optional explicit first user message passed to CreateObjective on each fire.
     *  Becomes the first user message in the objective's chat history. When unset, the
     *  fired objective defers to the selected variation's first_user_message_template.
     */
    firstUserMessage?: string;
    /**
     * Optional explicit variation. When unset, the agent's variation_selection_mode
     *  chooses per fire.
     */
    variationId?: string;
    /**
     * Optional data rendered into the variation's system_prompt_template when each
     *  fired objective is created. If the agent has a system_prompt_data_schema,
     *  this must satisfy it.
     */
    systemPromptData?: Record<string, unknown>;
    /**
     * Optional data rendered into the variation's first_user_message_template when
     *  each fired objective is created. Separate from `system_prompt_data`, which
     *  renders the system prompt template.
     */
    firstUserMessageData?: Record<string, unknown>;
    /**
     * Who to notify when an objective this schedule created completes. Unset
     *  sends nothing.
     */
    completionNotification?: AgentScheduleSpec_CompletionNotification;
    /**
     * The episodic memory key of every objective this schedule creates, the same
     *  as ObjectiveEpisodicConfig.key. Schedules of one agent that set the same
     *  key share memory with each other, and with the agent's other objectives
     *  that use it and have no tenant or subject. When unset, the key is
     *  `schedule:` followed by the schedule's ID, so each schedule has its own
     *  memory. Changing it does not move memories already stored. Ignored while
     *  the agent has enable_episodic_memory off.
     */
    episodicMemoryKey?: string;
}
/**
 * CompletionNotification is sent once per objective, the first time the
 *  objective stops working: it finished its turn and is waiting for input,
 *  finalized, failed or timed out. An objective waiting on sub-agents is
 *  still working. A cancelled or interrupted objective sends nothing.
 */
export interface AgentScheduleSpec_CompletionNotification {
    /**
     * Where to send the notification. The same destination may not be listed
     *  twice.
     */
    destinations: Array<NotificationDestination>;
    /**
     * Include the agent's last message in the notification, or its structured
     *  output when the agent has an output definition. Off by default, because
     *  it sends the objective's content outside Cadenya. Long messages are
     *  shortened.
     */
    includeLastAssistantMessage?: boolean;
}
/**
 * Schedule defines WHEN the schedule fires. Temporal-style structured form:
 *  a list of calendar rules (wall-clock) and/or interval rules (duration),
 *  OR'd together. At least one rule is required.
 */
export interface AgentScheduleSpec_Schedule {
    /**
     * Wall-clock rules. May be empty if `intervals` is non-empty.
     */
    calendars?: Array<Schedule_Calendar>;
    /**
     * Duration-based rules. May be empty if `calendars` is non-empty.
     */
    intervals?: Array<Schedule_Interval>;
    /**
     * IANA tz name (e.g. "America/New_York"). Required. Applies to calendars;
     *  intervals fire on wall-clock cadence anchored in this zone.
     */
    timezone?: string;
}
/**
 * AgentSkill is a block of Markdown instructions owned by an agent. The model
 *  sees a skill's key and description, and loads the body when it uses the
 *  skill. This is the summary view: it carries no body. Create, Get and Update
 *  return AgentSkillDetail, which does.
 */
export interface AgentSkill {
    /**
     * metadata.name is the skill's display name, for example
     *  "Refunds (canary)". It is never shown to the model.
     */
    metadata: ResourceMetadata;
    spec: AgentSkillSpec;
    /**
     * Details the server derives. Output only.
     */
    info: AgentSkillInfo;
}
/**
 * AgentSkillDetail is an AgentSkill with its body.
 */
export interface AgentSkillDetail {
    metadata: ResourceMetadata;
    spec: AgentSkillSpec;
    /**
     * Details the server derives. Output only.
     */
    info: AgentSkillInfo;
    /**
     * The skill's body, as Markdown.
     */
    content: string;
}
/**
 * AgentSkillInfo is read-only data about a skill.
 */
export interface AgentSkillInfo {
    /**
     * Size of the body in bytes.
     */
    sizeBytes: string;
    /**
     * Digest of the body, as "sha256:" followed by 64 hexadecimal characters.
     *  It changes whenever the body changes.
     */
    contentDigest: string;
    /**
     * The agent that owns the skill.
     */
    agent?: BareMetadata;
    createdBy?: Profile;
    /**
     * Number of the agent's variations that assign this skill. A skill cannot
     *  be deleted while this is above zero.
     */
    variationCount: number;
}
/**
 * AgentSkillSource names the agent skill an objective skill was copied from.
 */
export interface AgentSkillSource {
    /**
     * The agent skill. It may have been changed or deleted since.
     */
    agentSkill: BareMetadata;
}
/**
 * AgentSkillSpec is the part of a skill the model is shown before it loads
 *  the body.
 */
export interface AgentSkillSpec {
    /**
     * What the model sees and passes to use the skill. 1 to 64 characters of
     *  lowercase letters, digits and single hyphens, with no hyphen at either
     *  end. Two skills of one agent may share a key, so that a variation can try
     *  a replacement for a skill under the same key.
     */
    key: string;
    /**
     * When to use the skill. Shown to the model next to the key.
     */
    description: string;
    /**
     * Optional fields of the Agent Skills format. They are stored and returned
     *  unchanged and do not affect how the skill runs.
     */
    frontmatter?: SkillFrontmatter;
}
/**
 * Controls how variations are automatically selected when creating objectives
 *  Defaults to WEIGHTED when unspecified
 */
export type AgentSpecVariationSelectionMode = 'VARIATION_SELECTION_MODE_UNSPECIFIED' | 'VARIATION_SELECTION_MODE_RANDOM' | 'VARIATION_SELECTION_MODE_WEIGHTED';
/**
 * Agent specification (user-provided configuration)
 */
export interface AgentSpec {
    /**
     * Description of the agent's purpose
     */
    description?: string;
    /**
     * The URL that Cadenya will send events for any objective assigned to the agent.
     */
    webhookEventsUrl?: string;
    /**
     * Controls how variations are automatically selected when creating objectives
     *  Defaults to WEIGHTED when unspecified
     */
    variationSelectionMode?: AgentSpecVariationSelectionMode;
    /**
     * SystemPromptDataSchema enforces the shape of system_prompt_data when objectives are created. This is valuable when using liquid formatting in agent
     *  variation system prompt templates. The schema is also used when the agent is attached as a sub-agent, as it becomes the tool's input parameter schema.
     *  If omitted, the sub-agent schema will be loaded with a simple "prompt" free text string as its schema.
     */
    systemPromptDataSchema?: Record<string, unknown>;
    /**
     * Optional output definition for objectives created for this agent.
     *  When provided, Cadenya will append a tool to that will be called by the LLM in use by the variant to extract information in the format provided here.
     *  Use this option when you want structured data to be created by your objectives.
     */
    outputDefinition?: Record<string, unknown>;
    /**
     * Enable episodic memory for objectives created for this agent.
     *  When true, objective creation requires an episodic_memory key (unless
     *  always_include_subject_memories covers it) and the system finds or creates
     *  a memory layer for that (agent, tenant, subject, key), letting the agent
     *  store and retrieve memories across objectives that share them.
     *  Memory is agent-level so all variations of the agent share the same layers.
     */
    enableEpisodicMemory?: boolean;
    /**
     * How long episodic memories should be retained.
     *  Each new objective slides the layer's expiry forward by this duration, and
     *  stored entries expire this long after they are written.
     *  If not set, episodic memories are retained indefinitely.
     *  A duration string in seconds, such as "604800s".
     */
    episodicMemoryTtl?: string;
    /**
     * Always load the asserted subject's memories. Requires
     *  enable_episodic_memory. When an objective asserts a subject:
     *
     *  * Every memory layer this agent has for that subject loads into the
     *    cascade whatever its episodic key, followed by the agent's layers for
     *    the tenant that have no subject. Without this setting an objective
     *    reads only the layers with its own key or with no key. They rank below
     *    the objective's own memory_cascade references.
     *  * The episodic_memory key becomes optional. Without one, the agent stores
     *    memories in its layer for (agent, tenant, subject),
     *    so it remembers the person across objectives with no key from the
     *    caller. With one, the keyed layer receives writes and the subject's
     *    other layers, including that keyless one, still load beneath it.
     */
    alwaysIncludeSubjectMemories?: boolean;
    /**
     * What this agent's objectives send to the workspace's telemetry
     *  destinations. An objective keeps the setting its agent had when the
     *  objective was created.
     */
    telemetry?: AgentTelemetryConfig;
    /**
     * Continuous time in WAITING before an objective becomes IDLE.
     *  Defaults to three hours. Each objective keeps its creation-time setting.
     */
    objectiveIdleTimeout?: string;
}
/**
 * How much content spans carry. Defaults to CONTENT_CAPTURE_METADATA.
 */
export type AgentTelemetryConfigContentCapture = 'CONTENT_CAPTURE_UNSPECIFIED' | 'CONTENT_CAPTURE_NONE' | 'CONTENT_CAPTURE_METADATA' | 'CONTENT_CAPTURE_FULL';
/**
 * AgentTelemetryConfig controls what an agent's objectives send to telemetry
 *  destinations. It is set on the agent, not on a variation, so an experiment
 *  with a variation cannot change what leaves Cadenya.
 */
export interface AgentTelemetryConfig {
    /**
     * How much content spans carry. Defaults to CONTENT_CAPTURE_METADATA.
     */
    contentCapture?: AgentTelemetryConfigContentCapture;
}
/**
 * AgentVariation resource
 */
export interface AgentVariation {
    /**
     * Resource metadata
     */
    metadata: ResourceMetadata;
    /**
     * Variation specification
     */
    spec: AgentVariationSpec;
    /**
     * Read-only summary information
     */
    info: AgentVariationInfo;
}
/**
 * AgentVariationInfo provides read-only summary information about a variation
 */
export interface AgentVariationInfo {
    /**
     * Number of individual tools assigned to this variation
     */
    toolCount: number;
    /**
     * Number of tool sets assigned to this variation
     */
    toolSetCount: number;
    /**
     * Number of sub-agents assigned to this variation
     */
    subAgentCount: number;
    createdBy?: Profile;
    /**
     * Metadata for the model assigned to this variation
     */
    model?: ResourceMetadata;
    /**
     * Thompson Sampling score: posterior mean of Beta(ts_alpha, ts_beta).
     *  Range [0, 1] where 0.5 = neutral, >0.5 = positive, <0.5 = negative.
     */
    score: number;
    /**
     * Total number of objective feedbacks received for this variation
     */
    feedbackCount: number;
    /**
     * Number of distinct callable tools available through this variation's
     *  assignments after normalization. Expands tool sets and deduplicates tools
     *  also assigned directly. Each sub-agent or pool contributes one callable
     *  tool; sub-agent assignments and pool members are not expanded. Counts the
     *  full normalized set, regardless of which tools progressive discovery has loaded.
     */
    effectiveToolCount: number;
    /**
     * Current display metadata for targets explicitly referenced by
     *  spec.assignments and spec.skill_assignments, keyed by canonical resource
     *  ID. Includes tools, tool sets, sub-agents, agent pools and skills in one
     *  map; each value's id equals its key. Does not expand
     *  tools within assigned tool sets, assignments within sub-agents, or pool members.
     *  Populated whenever info is returned; empty when there are no assignments.
     *  Missing or inaccessible targets are omitted, and names may be absent.
     *  Clients use spec for assignment type/order and fall back to the ID when
     *  display metadata is unavailable. This map never accepts assignment writes.
     */
    assignmentMetadata: Record<string, BareMetadata>;
    /**
     * Number of agent pools assigned to this variation.
     */
    agentPoolCount: number;
    /**
     * Number of skills assigned to this variation.
     */
    skillCount: number;
}
/**
 * Which events of this agent's sub-agents appear on the event stream and
 *  history of its own widget conversations. Unset means none.
 *
 *  The setting covers the sub-agents an objective starts directly. A
 *  sub-agent's own sub-agents surface only while every agent on the path
 *  also sets it, and at the lowest level on that path. It is read when an
 *  objective starts: changing it does not affect objectives already
 *  running. A session that can see a sub-agent's event can also act on it
 *  (approve or deny the tool call, answer the request for input).
 */
export type AgentVariationSpecSubAgentEvents = 'SUB_AGENT_EVENTS_UNSPECIFIED' | 'SUB_AGENT_EVENTS_NONE' | 'SUB_AGENT_EVENTS_INTERACTIVE' | 'SUB_AGENT_EVENTS_ALL';
/**
 * AgentVariationSpec defines the complete operational configuration for a
 *  variation, including assignments. Reads always populate both assignment lists,
 *  even when include_info is false. Create and update validate and persist the
 *  configuration atomically: any invalid target or cascade rejects the entire
 *  request. Targets must belong to the variation's workspace and pass the same
 *  eligibility checks as the dedicated add methods.
 */
export interface AgentVariationSpec {
    /**
     * Liquid template for the system prompt of objectives using this variation.
     *  Rendered with CreateObjectiveRequest.system_prompt_data into Objective.system_prompt.
     */
    systemPromptTemplate?: string;
    /**
     * ProgressiveDiscovery is an optional config that, when set, will load a Cadenya provided tool that
     *  can search for tools in the assigned tool sets or tools.
     *
     *  Note: Sub-agents and agent pools are always loaded as tools regardless of this value.
     */
    progressiveDiscovery?: AgentVariationSpec_ProgressiveDiscovery;
    /**
     * Execution constraints
     */
    constraints?: AgentVariationSpec_Constraints;
    /**
     * Human-readable description of what this variation does or when it should be used
     */
    description?: string;
    /**
     * Model configuration for this variation
     */
    modelConfig?: AgentVariationSpec_ModelConfig;
    /**
     * Compaction configuration for managing context window limits during long-running objectives.
     *  When not set, the system uses a default summarization strategy at 75% context window usage.
     */
    compactionConfig?: AgentVariationSpec_CompactionConfig;
    /**
     * Liquid template for the first user message of objectives using this variation.
     *  Rendered with CreateObjectiveRequest.first_user_message_data into
     *  Objective.first_user_message, the first user message in the LLM chat history.
     *  CreateObjectiveRequest.first_user_message, when set, overrides the rendered
     *  result. If neither this template nor first_user_message is present, objective
     *  creation is rejected with InvalidArgument.
     */
    firstUserMessageTemplate?: string;
    /**
     * Complete set of assigned tools, tool sets, sub-agents, and agent pools. Order has no
     *  meaning. Duplicate (target kind, canonical target ID) pairs are collapsed.
     *  On create, omitted or empty means no assignments. On update, selecting
     *  spec.assignments in update_mask replaces the entire set; empty clears it.
     */
    assignments?: Array<VariationAssignment>;
    /**
     * Which events of this agent's sub-agents appear on the event stream and
     *  history of its own widget conversations. Unset means none.
     *
     *  The setting covers the sub-agents an objective starts directly. A
     *  sub-agent's own sub-agents surface only while every agent on the path
     *  also sets it, and at the lowest level on that path. It is read when an
     *  objective starts: changing it does not affect objectives already
     *  running. A session that can see a sub-agent's event can also act on it
     *  (approve or deny the tool call, answer the request for input).
     */
    subAgentEvents?: AgentVariationSpecSubAgentEvents;
    /**
     * Skills of the agent that this variation activates. Order has no meaning.
     *  At most 32, each skill once, and no two with the same key: the key is
     *  what the model uses to pick a skill. A skill of another agent is
     *  InvalidArgument.
     *  On create, omitted or empty means no skills. On update, selecting
     *  spec.skill_assignments in update_mask replaces the entire list; empty
     *  clears it.
     */
    skillAssignments?: Array<VariationSkillAssignment>;
}
/**
 * CompactionConfig defines how context window compaction behaves for objectives using this variation.
 */
export interface AgentVariationSpec_CompactionConfig {
    /**
     * Trigger threshold as a percentage of the model's context window (0.0 to 1.0).
     *  When input tokens reach this percentage of the model's limit, compaction triggers.
     *  Default: 0.75 (75%)
     */
    triggerThreshold?: number;
    /**
     * Strategies — set one or more. When multiple are set, they execute in order:
     *  tool_result_clearing → summarization.
     *  When none are set, defaults to summarization with the system default prompt.
     */
    summarization?: CompactionConfig_SummarizationStrategy;
    toolResultClearing?: CompactionConfig_ToolResultClearingStrategy;
}
export interface AgentVariationSpec_Constraints {
    /**
     * The maximum number of tool calls that can be made. 0 means no limit.
     */
    maxToolCalls?: number;
    /**
     * The maximum number of sub-objectives that can be created. 0 means no limit.
     */
    maxSubObjectives?: number;
    /**
     * No longer enforced. Objectives are not timed out for inactivity: an
     *  idle objective stays in its state until it is continued or cancelled.
     *  The field is still accepted and stored so existing clients keep
     *  working, but it has no effect. Between 1 minute and 24 hours when set,
     *  expressed as a duration string in seconds (e.g. "7200s").
     *
     *  SDKs represent this as a duration string, like AgentScheduleSpec.every,
     *  rather than an integer.
     */
    inactivityTimeout?: string;
}
/**
 * Reasoning effort. Requires the model's "reasoning" capability.
 */
export type AgentVariationSpecModelConfigReasoningEffort = 'REASONING_EFFORT_UNSPECIFIED' | 'REASONING_EFFORT_NONE' | 'REASONING_EFFORT_LOW' | 'REASONING_EFFORT_MEDIUM' | 'REASONING_EFFORT_HIGH';
/**
 * ModelConfig defines the model configuration for a variation.
 *
 *  Every knob besides model_id is honored only when the assigned model's
 *  spec.capabilities lists the matching capability.
 */
export interface AgentVariationSpec_ModelConfig {
    /**
     * The model identifier for the agent variation to use. Should be either the reference key (ai-provider.model-name) or the canonical model ID (e.g.: "model_ABC123")
     */
    modelId: string;
    /**
     * Sampling temperature for model inference (0.0 to 1.0)
     *  Lower values produce more deterministic outputs, higher values increase randomness.
     *  Presence-tracked so a deliberate 0.0 (fully deterministic) is
     *  distinguishable from unset.
     */
    temperature?: number;
    /**
     * Nucleus sampling: only tokens comprising the top_p probability mass
     *  are considered. Requires the model's "topP" capability.
     */
    topP?: number;
    /**
     * Only sample from the top_k most likely tokens.
     *  Requires the model's "topK" capability.
     */
    topK?: number;
    /**
     * Sequences that stop generation when produced. Empty means none.
     *  No count cap here — providers impose their own limits (surfaced as
     *  the "stopSequences" capability's `limit` on the model spec), and it
     *  is the caller's responsibility to stay within the selected model's
     *  limit. Requires the model's "stopSequences" capability.
     */
    stopSequences?: Array<string>;
    /**
     * Cap on output tokens per LLM call. Must not exceed the model's
     *  spec.max_output_tokens. Requires the model's "maxOutputTokens"
     *  capability.
     */
    maxOutputTokens?: number;
    /**
     * Reasoning effort. Requires the model's "reasoning" capability.
     */
    reasoningEffort?: AgentVariationSpecModelConfigReasoningEffort;
    /**
     * Prompt/token caching. Requires the model's "caching" capability.
     *  Presence-tracked tri-state: unset means the default — caching is ON
     *  whenever the model has the capability; false opts this variation
     *  out; true is an explicit opt-in (equivalent to unset).
     */
    cachingEnabled?: boolean;
    /**
     * Token streaming. Requires the model's "streaming" capability.
     *  Presence-tracked tri-state: unset means the default — completions
     *  stream whenever the model has the capability, so live streams that
     *  set includeDeltas receive text as it is generated; false opts this
     *  variation out (for example, for a provider credential that is not
     *  allowed to stream); true is an explicit opt-in (equivalent to unset).
     */
    streamingEnabled?: boolean;
}
/**
 * ProgressiveDiscovery is used to indicate that the agent should automatically discover tools that are not explicitly assigned to it.
 *  Max tools is the maximum number of tools that can be discovered per search.
 *  Hints are optional hints for tool search. These are used in conjunction with the context-aware tool search and can help select the best tools for the task.
 */
export interface AgentVariationSpec_ProgressiveDiscovery {
    /**
     * The most tool names tool_search will load in a single call. Requesting more
     *  than this returns an error telling the model to retry in smaller batches --
     *  it is a per-call batch limit, not a ceiling on how many tools an objective
     *  may end up with.
     */
    maxTools?: number;
    /**
     * Free-text guidance appended to the discoverable-tools appendix in the
     *  system prompt. Hints steer the model's choice of tool names; they do not
     *  filter or rank anything, because tool_search matches names exactly rather
     *  than searching.
     */
    hints?: Array<string>;
}
export interface ApproveRevisionRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * ID of the proposed revision to approve.
     */
    id?: string;
    /**
     * Check whether the approval would succeed without changing anything. The
     *  response describes the revision that would be recorded; it is not stored.
     */
    validateOnly?: boolean;
}
export interface ApproveToolCallRequest {
    workspaceId?: string;
    /**
     * The ID of the objective. Supports "external_id:" prefix for external IDs.
     */
    objectiveId?: string;
    /**
     * The ID of the tool call to approve
     */
    toolCallId?: string;
}
export interface ArchiveAgentJudgeRequest {
    workspaceId?: string;
    agentId?: string;
    id?: string;
}
/**
 * Archive an active or inactive pool, preserving membership and assignments.
 */
export interface ArchiveAgentPoolRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * AgentPool ID. Accepts the canonical `apool_…` form or the `external_id:<value>` form.
     */
    id?: string;
}
/**
 * Archive agent request
 */
export interface ArchiveAgentRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Agent ID. Accepts the canonical `agent_…` form or the `external_id:<value>` form.
     */
    id?: string;
}
/**
 * Archive agent schedule request.
 */
export interface ArchiveAgentScheduleRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Agent ID. Accepts the canonical `agent_…` form or the `external_id:<value>` form.
     */
    agentId?: string;
    /**
     * Schedule ID. Accepts the canonical `as_…` form or the `external_id:<value>` form.
     */
    id?: string;
}
/**
 * Archive tool set request
 */
export interface ArchiveToolSetRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Tool set ID. Accepts the canonical ts_… form or the
     *  external_id:<value> form.
     */
    id?: string;
}
/**
 * Archive widget request.
 */
export interface ArchiveWidgetRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Widget ID. Accepts the canonical `wgt_…` form or the `external_id:<value>` form.
     */
    id?: string;
}
export interface AssistantMessage {
    content?: string;
    toolCalls: Array<AssistantToolCall>;
    /**
     * Token usage of the LLM completion that produced this message. Unset on
     *  messages recorded before usage was tracked per completion.
     */
    usage?: TokenUsage;
    /**
     * The model that produced this message, as resolved at call time. A
     *  variation's model can change while an objective runs, so the objective's
     *  config snapshot does not answer this on its own.
     */
    model?: ResourceMetadata;
    /**
     * Identifies the LLM completion that produced this message. Streamed
     *  AssistantMessageDelta fragments carry the same value. Empty on messages
     *  recorded before completions were identified.
     */
    completionId?: string;
}
/**
 * AssistantMessageDelta is a fragment of assistant text as the model generates
 *  it. It is transient: delivered only on live streams that opt in with
 *  includeDeltas, never stored in event history or delivered to webhooks, and
 *  its dlt_ event ID is not a reconnect cursor.
 *
 *  A stream delivers a completion's fragments only when it can deliver all of
 *  them: it must receive the first fragment (offset 0), and once a fragment is
 *  missing it sends no more for that completion. A client that connects in the
 *  middle of a completion therefore sees no fragments for it and renders the
 *  durable AssistantMessage when it arrives. Fragments always arrive after the
 *  event whose sequence is after_sequence.
 *
 *  Concatenate the fragments that share a completion_id in arrival order. The
 *  durable AssistantMessage that follows carries the same completion_id and is
 *  authoritative: replace the accumulated text with it. A retried completion
 *  gets a new completion_id, so drop fragments whose completion_id never
 *  receives a final message.
 */
export interface AssistantMessageDelta {
    /**
     * Identifies the LLM completion this fragment belongs to.
     */
    completionId: string;
    /**
     * The text generated since the previous fragment for this completion.
     */
    text: string;
    /**
     * The objective's latest committed event sequence when the completion
     *  started. The fragment is delivered after the event with this sequence.
     */
    afterSequence: number;
    /**
     * Where this fragment starts within the completion's assistant text, in
     *  UTF-8 bytes. The first fragment of a completion has offset 0.
     */
    offset: number;
}
export interface AssistantToolCall {
    tool?: CallableTool;
    arguments: string;
    functionName: string;
    /**
     * The ID of the objective tool call record created for this call. Matches
     *  tool_call_id on the ToolCalled, ToolApprovalRequested, ToolResult and
     *  ToolError events that follow. Empty on assistant messages recorded
     *  before this field existed.
     */
    toolCallId?: string;
}
export type AutoModeConfigPassingMode = 'PASSING_MODE_UNSPECIFIED' | 'PASSING_MODE_ALL' | 'PASSING_MODE_NONE' | 'PASSING_MODE_MOST';
/**
 * AutoModeConfig configures the questions and passing mode for automatic approval.
 */
export interface AutoModeConfig {
    questions: Array<AutoModeQuestion>;
    passingMode: AutoModeConfigPassingMode;
    /**
     * Optional guidance returned to the agent when the decision thresholds fail.
     *  When empty, a default denial message is used. Client errors never use this message.
     */
    failureMessage?: string;
}
/**
 * AutoModeQuestion defines a question and confidence threshold for automatic approval.
 */
export interface AutoModeQuestion {
    /**
     * Question is the prompt evaluated by the decision model.
     */
    question: string;
    /**
     * Threshold is the confidence score that the decision model must exceed to pass.
     */
    threshold: number;
}
/**
 * BareMetadata contains the minimal metadata for a resource: the ID and an
 *  optional human-readable name. These are used for reference fields where the
 *  full metadata (account scoping, timestamps, labels, external IDs) is not
 *  needed — e.g., the assignment metadata inside agent variation info or the
 *  tools assigned to an objective. Both fields are server-populated; clients
 *  provide IDs through sibling fields rather than by constructing a
 *  BareMetadata themselves.
 */
export interface BareMetadata {
    id: string;
    /**
     * Human-readable name of the referenced resource, populated by the server
     *  on reads for convenience. Absent on references to resources that do not
     *  have a name.
     */
    name?: string;
}
/**
 * BedrockConfig selects the AWS source Region used for Bedrock Runtime calls.
 */
export interface BedrockConfig {
    region?: string;
}
/**
 * CallableTool is a union that represents a tool that can be called by an agent. In Cadenya, a tool that is used within an agent objective
 *  might be a user-defined tool (IE: MCP, HTTP), another Agent (useful to separate context), or a Cadenya Tool (one Cadenya provides).
 */
export type CallableTool = CallableTool_Tool | CallableTool_Agent | CallableTool_CadenyaProvidedTool | CallableTool_AgentPool;
export interface CancelObjectiveRequest {
    workspaceId?: string;
    /**
     * The ID of the objective. Supports "external_id:" prefix for external IDs.
     */
    objectiveId?: string;
    /**
     * Optional reason for cancellation
     */
    reason?: string;
}
/**
 * Prompt/token caching (ModelConfig.caching_enabled). A model that
 *  cannot cache prompt prefixes simply omits this capability. When the
 *  capability is present, caching defaults to ON — a variation opts out
 *  by setting caching_enabled to false.
 */
export interface Capability_Caching {
}
/**
 * Per-request output token cap (ModelConfig.max_output_tokens).
 *  The effective ceiling is ModelSpec.max_output_tokens.
 */
export interface Capability_MaxOutputTokens {
}
/**
 * Adding tools partway through a conversation. Tools that an objective
 *  loads with progressive discovery reach the model at the point they were
 *  loaded, which keeps the prompt cache and earlier reasoning valid. For a
 *  model without this capability, loaded tools join the list at the start
 *  of the request instead. There is no ModelConfig setting for it.
 */
export interface Capability_MidConversationTools {
}
/**
 * How reasoning is enabled for this model. Catalog data used to decide
 *  whether thinking is requested for objective iterations on this model.
 */
export type CapabilityReasoningMode = 'MODE_UNSPECIFIED' | 'MODE_ADAPTIVE' | 'MODE_BUDGET';
/**
 * Reasoning / extended thinking (ModelConfig.reasoning_effort). A model
 *  that does not reason simply omits this capability.
 */
export interface Capability_Reasoning {
    /**
     * How reasoning is enabled for this model. Catalog data used to decide
     *  whether thinking is requested for objective iterations on this model.
     */
    mode: CapabilityReasoningMode;
}
/**
 * Custom stop sequences (ModelConfig.stop_sequences).
 */
export interface Capability_StopSequences {
    /**
     * Maximum number of stop sequences the model accepts per request.
     *  0 means the provider imposes no meaningful limit.
     */
    limit: number;
}
/**
 * Token streaming (ModelConfig.streaming_enabled). Advertised only where
 *  Cadenya streams completions for the model's provider. When the
 *  capability is present, streaming defaults to ON — a variation opts out
 *  by setting streaming_enabled to false.
 */
export interface Capability_Streaming {
}
/**
 * Native JSON Schema response formatting for objective output.
 */
export interface Capability_StructuredOutput {
}
/**
 * Sampling temperature (ModelConfig.temperature).
 */
export interface Capability_Temperature {
}
/**
 * Top-k sampling (ModelConfig.top_k).
 */
export interface Capability_TopK {
}
/**
 * Nucleus sampling (ModelConfig.top_p).
 */
export interface Capability_TopP {
}
/**
 * Response to clearing the remote secret cache. It has no fields; a named
 *  message leaves room for some later without breaking clients.
 */
export interface ClearRemoteSecretCacheResponse {
}
/**
 * A tool defined by the caller when an objective is created and executed by
 *  the caller. Cadenya stores it as a bare tool in the agent's client tools
 *  tool set and hands each call back over the event stream (a ToolCalled
 *  event with the call waiting for content); the caller reports the result
 *  with SetToolCallContent. Only the client tools sent with a create request
 *  are loaded into that objective.
 */
export interface ClientToolDefinition {
    /**
     * The function name the model calls, also the name callers match calls
     *  on. Letters, digits, "_" and "-", at most 64 characters, neither starting
     *  nor ending with "_". A client tool takes precedence over a tool from the
     *  agent variation with the same function name; names reserved by
     *  Cadenya-provided tools are rejected.
     */
    name: string;
    /**
     * What the tool does, shown to the model.
     */
    description?: string;
    /**
     * JSON Schema for the tool's arguments. Omitted means the tool takes no
     *  arguments.
     */
    parameters?: Record<string, unknown>;
    /**
     * When true, each call waits for ApproveToolCall before it is handed to
     *  the caller to execute.
     */
    requiresApproval?: boolean;
}
/**
 * The tools a caller defines and executes for one objective, and the
 *  settings that apply to them.
 */
export interface ClientTools {
    /**
     * The tool definitions. Names must be unique within the list.
     */
    definitions: Array<ClientToolDefinition>;
}
/**
 * Compact objective request. Compaction is queued for a busy agent loop and starts immediately for a waiting or idle objective.
 */
export interface CompactObjectiveRequest {
    workspaceId?: string;
    /**
     * The ID of the objective. Supports "external_id:" prefix for external IDs.
     */
    objectiveId?: string;
    /**
     * Optional compaction config override. When not set, uses the variation's compaction_config.
     */
    compactionConfig?: AgentVariationSpec_CompactionConfig;
}
/**
 * SummarizationStrategy configures LLM-powered summarization of older conversation turns.
 */
export interface CompactionConfig_SummarizationStrategy {
    /**
     * Custom instructions that guide what the summarizer preserves.
     *  Replaces the default summarization prompt entirely.
     *  Example: "Preserve all code snippets, variable names, and technical decisions."
     */
    instructions?: string;
}
/**
 * ToolResultClearingStrategy configures clearing of older tool result content.
 */
export interface CompactionConfig_ToolResultClearingStrategy {
    /**
     * Number of most recent tool call results to keep intact.
     *  Older tool results have their content replaced with "[result cleared]"
     *  while preserving the assistant tool call message (function name, arguments).
     *  Default: 2
     */
    preserveRecentResults?: number;
}
/**
 * Marks the tool as bare: it has no execution adapter of its own and
 *  relies on the parent tool set being a Bare tool set. Present so a
 *  webhook consumer can tell a tool is bare from the tool data alone,
 *  without cross-referencing the tool set.
 */
export interface Config_Bare {
    /**
     * When set, the tool call's result is recorded immediately as this
     *  fixed text instead of parking the call to wait for externally
     *  supplied content. The tool_called event is still emitted. Useful for
     *  tools whose dispatch is the intent (e.g. a frontend renders a
     *  component from the call parameters) but whose LLM turn still needs
     *  tool-result content.
     */
    alwaysSetResult?: string;
}
export type ConfigHttpRequestMethod = 'HTTP_METHOD_UNSPECIFIED' | 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export interface Config_HTTP {
    requestMethod: ConfigHttpRequestMethod;
    path?: string;
    query?: string;
    headers?: Record<string, string>;
    /**
     * These are only used when the request method is a POST, PUT, or PATCH
     */
    requestBodyTemplate?: string;
    requestBodyContentType?: string;
}
export interface Config_MCP {
    /**
     * Tool behavior annotations from the MCP server, captured during sync.
     */
    annotations?: MCP_Annotations;
}
export interface Config_OpenAPI {
    path?: string;
    method?: string;
    /**
     * The server URL this operation's requests are sent to when the tool set has
     *  no base_url, resolved from the spec on every sync: the operation's
     *  servers, else its path's, else the spec's top-level servers (the entry
     *  named by the tool set's server_name, else the first), with server
     *  variables set to their defaults and a relative URL resolved against the
     *  spec URL. A spec without servers resolves to the spec URL's origin.
     *  Empty when it cannot be resolved, such as a relative server in an
     *  uploaded spec. Set by sync.
     */
    serverUrl?: string;
}
/**
 * ContextLengths is the measured character length of each distinct component
 *  of an iteration's assembled context window. Values are raw character
 *  lengths of the component as assembled into the request — token estimates
 *  are derived by the client against input_tokens (component share =
 *  component length / sum of all lengths).
 *
 *  New components are added as new fields — wire-compatible; absent
 *  components read as 0.
 */
export interface ContextLengths {
    /**
     * Character length of the objective's base system prompt (rendered variation
     *  template). Not tokens -- see the message comment.
     */
    systemPrompt: number;
    /**
     * Character length of the episodic memory appendix attached to the system prompt.
     *  Field numbers here are stored with every iteration, so they keep their
     *  values: 2 was the length of the memory skills listing and stays unused.
     */
    episodicMemory: number;
    /**
     * Character length of the discoverable/available-tools appendix attached to the
     *  system prompt.
     */
    availableTools: number;
    /**
     * Character length of the serialized tool definitions sent with the completion
     *  request (names, descriptions, and JSON-schema parameters).
     */
    toolDefinitions: number;
    /**
     * Character length of the chat history messages with the user role.
     */
    userMessages: number;
    /**
     * Character length of the chat history messages with the assistant role.
     */
    assistantMessages: number;
    /**
     * Character length of the tool results present in the chat history.
     */
    toolResults: number;
    /**
     * Character length of the skill catalog attached to the system prompt: the
     *  keys and descriptions of the objective's skills. Skill bodies the model
     *  loaded count as tool results.
     */
    skillCatalog?: number;
}
export interface ContextWindowCompacted {
    /**
     * The new context window created by this compaction
     */
    newContextWindow: ObjectiveContextWindowData;
    /**
     * The strategies that were applied during this compaction
     */
    strategies: Array<string>;
    /**
     * Number of messages that were compacted
     */
    messagesCompacted: number;
    /**
     * The summary generated by the summarization strategy, if used.
     */
    summary?: string;
}
export interface ContinueObjectiveRequest {
    workspaceId?: string;
    /**
     * The ID of the objective. If you have assigned an external ID to the objective, you can prefix the ID with "external_id:". For example, "external_id:1234567890". Otherwise, the ID assigned by Cadenya should be used.
     */
    objectiveId?: string;
    /**
     * The user message to send to the objective.
     */
    message: string;
    /**
     * When false, the objective must be waiting and the message is sent immediately.
     *  When true, a waiting or idle objective still receives the message immediately; an
     *  objective whose agent loop is busy queues it instead, and the agent picks it
     *  up before its next assistant turn. Queued messages can be listed and removed
     *  until then.
     */
    enqueue?: boolean;
}
/**
 * ContinueObjectiveResponse reports whether the message joined the conversation
 *  immediately or was queued for the agent loop.
 */
export type ContinueObjectiveResponse = ContinueObjectiveResponse_Event | ContinueObjectiveResponse_QueuedAction;
export interface CreateAIProviderKeyRequest {
    /**
     * The workspace that will own this key.
     */
    workspaceId?: string;
    metadata: CreateResourceMetadata;
    spec: AIProviderKeySpec;
}
export interface CreateAPIKeyRequest {
    metadata: CreateAccountResourceMetadata;
    spec: APIKeySpec;
}
/**
 * CreateAccountResourceMetadata contains the user-provided fields for creating
 *  an account-scoped resource. Read-only fields (id, account_id, profile_id) are excluded
 *  since they are set by the server.
 */
export interface CreateAccountResourceMetadata {
    /**
     * Human-readable name for the resource (e.g., "Production API Key", "Staging Workspace")
     */
    name: string;
    /**
     * External ID for the resource (e.g., a workflow ID from an external system)
     */
    externalId?: string;
    /**
     * Key-value pairs for categorization and filtering. Values are 0-63
     *  alphanumeric characters with "-", "_", or "." allowed between; keys
     *  follow the same shape and additionally accept an optional DNS-subdomain
     *  prefix (e.g. "cadenya.com/") of at most 253 characters.
     *  Examples: {"environment": "production", "team": "platform", "version": "v2"}
     */
    labels?: Record<string, string>;
}
export interface CreateAgentJudgeRequest {
    workspaceId?: string;
    agentId?: string;
    metadata: CreateResourceMetadata;
    spec: AgentJudgeSpec;
}
/**
 * Create a pool in INACTIVE state. Validate and persist membership atomically.
 */
export interface CreateAgentPoolRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    metadata: CreateResourceMetadata;
    spec: AgentPoolSpec;
}
/**
 * Create agent request
 */
export interface CreateAgentRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    metadata: CreateResourceMetadata;
    spec: AgentSpec;
    /**
     * Optional default variation to add to the agent on create. Its spec accepts
     *  assignments and skill_assignments using the same atomic validation
     *  as CreateAgentVariation. Failure rejects the entire agent creation.
     */
    defaultVariation?: CreateAgentVariationRequest;
}
/**
 * Create agent schedule request.
 */
export interface CreateAgentScheduleRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Agent ID. Accepts the canonical `agent_…` form or the `external_id:<value>` form.
     */
    agentId?: string;
    metadata: CreateResourceMetadata;
    spec: AgentScheduleSpec;
}
/**
 * Create agent skill request.
 */
export interface CreateAgentSkillRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Agent ID. Accepts the canonical `agent_…` form or the `external_id:<value>` form.
     */
    agentId?: string;
    metadata: CreateResourceMetadata;
    spec: AgentSkillSpec;
    /**
     * The skill's body, as Markdown. 1 byte to 100 KiB.
     */
    content: string;
}
/**
 * Create agent variation request
 */
export interface CreateAgentVariationRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Agent ID. Accepts the canonical `agent_…` form or the `external_id:<value>` form.
     */
    agentId?: string;
    metadata: CreateResourceMetadata;
    spec: AgentVariationSpec;
}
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
export type CreateAndStreamObjectiveRequestSubAgentInheritance = 'SUB_AGENT_INHERITANCE_NONE' | 'SUB_AGENT_INHERITANCE_DIRECT' | 'SUB_AGENT_INHERITANCE_ALL';
/**
 * The request body for creating an objective and streaming its events.
 *  Accepts everything Create objective accepts, and additionally requires
 *  `metadata.externalId`, which is the idempotency key for the stream, and
 *  accepts the stream-only `includeDeltas` flag.
 */
export interface CreateAndStreamObjectiveRequest {
    workspaceId: string;
    agentId: string;
    /**
     * Optional explicit variation selection. Overrides the agent's variation_selection_mode.
     */
    variationId?: string;
    /**
     * Required here, though Create objective leaves it optional: the external
     *  ID inside it is the idempotency key that makes a retry of this request
     *  resume the objective instead of starting another.
     */
    metadata: CreateAndStreamObjectiveRequest_Metadata;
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
    episodicMemory?: ObjectiveEpisodicConfig;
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
    subAgentInheritance?: CreateAndStreamObjectiveRequestSubAgentInheritance;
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
/**
 * Objective metadata, with an external ID that is required here because
 *  it is the request's idempotency key: repeating a request that carries
 *  an external ID already in use attaches to that objective instead of
 *  starting a second one.
 */
export interface CreateAndStreamObjectiveRequest_Metadata {
    /**
     * Key-value pairs for categorization and filtering. Values are 0-63
     *  alphanumeric characters with "-", "_", or "." allowed between; keys
     *  follow the same shape and additionally accept an optional DNS-subdomain
     *  prefix (e.g. "cadenya.com/") of at most 253 characters.
     *  Examples: {"priority": "high", "source": "api", "workflow": "onboarding"}
     */
    labels?: Record<string, string>;
    /**
     * External ID for the objective (e.g., a workflow ID from an external
     *  system), and this request's idempotency key. Required here, though
     *  Create objective leaves it optional. Reusing a value that already
     *  exists in the workspace attaches to that objective and streams it
     *  rather than creating another; Create objective instead rejects a
     *  duplicate with AlreadyExists.
     */
    externalId: string;
}
/**
 * One message on the create-and-stream feed. The first message is always
 *  the `objective` variant, sent as soon as the objective exists; every
 *  message after it is an `event`.
 */
export type CreateAndStreamObjectiveResponse = CreateAndStreamObjectiveResponse_Objective | CreateAndStreamObjectiveResponse_Event;
export interface CreateMemoryEntryRequest {
    workspaceId?: string;
    /**
     * Memory layer ID. Accepts canonical memlyr_… form or external_id:<value> form.
     */
    memoryLayerId?: string;
    metadata: CreateResourceMetadata;
    spec: MemoryEntryCreateSpec;
}
export interface CreateMemoryLayerRequest {
    workspaceId?: string;
    metadata: CreateResourceMetadata;
    spec: MemoryLayerSpec;
    /**
     * Optional tenant assertion: narrows the layer to the customer's org or
     *  company. Upserts the tenant record, the same way as on
     *  CreateObjectiveRequest, so a layer can be prepared for a tenant before any
     *  of its objectives exist.
     */
    tenant?: TenantAssertion;
    /**
     * Optional subject assertion: the person within the tenant this layer
     *  serves. Requires `tenant`.
     */
    subject?: SubjectAssertion;
}
/**
 * Create model request. The model is created on the given AI provider key with
 *  PROVENANCE_MANUALLY_ENTERED and STATE_ENABLED. The key must be customer
 *  provided and its provider must accept manual definitions (see
 *  AIProviderKeyInfo.model_management).
 */
export interface CreateModelRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * The AI provider key the model routes through. Accepts the canonical
     *  `aipk_…` form or the `external_id:<value>` form.
     */
    aiProviderKeyId?: string;
    metadata: CreateResourceMetadata;
    spec: ModelSpec;
}
/**
 * Request to submit feedback for an objective
 */
export interface CreateObjectiveFeedbackRequest {
    workspaceId?: string;
    /**
     * The ID of the objective. Supports "external_id:" prefix for external IDs.
     */
    objectiveId?: string;
    metadata: CreateOperationMetadata;
    data: ObjectiveFeedbackData;
}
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
export type CreateObjectiveRequestSubAgentInheritance = 'SUB_AGENT_INHERITANCE_NONE' | 'SUB_AGENT_INHERITANCE_DIRECT' | 'SUB_AGENT_INHERITANCE_ALL';
export interface CreateObjectiveRequest {
    workspaceId: string;
    agentId: string;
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
    episodicMemory?: ObjectiveEpisodicConfig;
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
    subAgentInheritance?: CreateObjectiveRequestSubAgentInheritance;
    /**
     * The caller's trace context. When the workspace exports telemetry, each
     *  iteration's trace links to the caller's span, so the objective can be
     *  found from the trace that started it. Trace headers on the request
     *  itself are ignored: pass the context here.
     */
    tracingContext?: TracingContext;
}
/**
 * Whether the sub-agents this objective starts receive a copy of this
 *  secret. Unset means none do. A sub-agent's copy resolves in its tool
 *  calls the same way the secret does here.
 */
export type CreateObjectiveRequestSecretSubAgentInheritance = 'SUB_AGENT_INHERITANCE_NONE' | 'SUB_AGENT_INHERITANCE_DIRECT' | 'SUB_AGENT_INHERITANCE_ALL';
export interface CreateObjectiveRequest_Secret {
    name?: string;
    /**
     * The secret's value. Set exactly one of value or remote.
     */
    value?: string;
    /**
     * Whether the sub-agents this objective starts receive a copy of this
     *  secret. Unset means none do. A sub-agent's copy resolves in its tool
     *  calls the same way the secret does here.
     */
    subAgentInheritance?: CreateObjectiveRequestSecretSubAgentInheritance;
    /**
     * Fetch the value from a URL instead of storing it. Cadenya calls the URL
     *  when a tool call first reads the secret, not when the objective is
     *  created. Set exactly one of value or remote. Sub-agents that inherit the
     *  secret call the same URL.
     */
    remote?: RemoteSecretSource;
}
/**
 * CreateOperationMetadata contains the user-provided fields for creating
 *  an operation. Read-only fields (id, account_id, workspace_id, created_at, profile_id)
 *  are excluded since they are set by the server.
 */
export interface CreateOperationMetadata {
    /**
     * Key-value pairs for categorization and filtering. Values are 0-63
     *  alphanumeric characters with "-", "_", or "." allowed between; keys
     *  follow the same shape and additionally accept an optional DNS-subdomain
     *  prefix (e.g. "cadenya.com/") of at most 253 characters.
     *  Examples: {"priority": "high", "source": "api", "workflow": "onboarding"}
     */
    labels?: Record<string, string>;
    /**
     * External ID for the operation (e.g., a workflow ID from an external system)
     */
    externalId?: string;
}
/**
 * CreateResourceMetadata contains the user-provided fields for creating
 *  a workspace-scoped resource. Read-only fields (id, account_id, workspace_id, profile_id,
 *  created_at) are excluded since they are set by the server.
 */
export interface CreateResourceMetadata {
    /**
     * Human-readable name for the resource (e.g., "Customer Support Agent", "Email Tool")
     */
    name: string;
    /**
     * External ID for the resource (e.g., a workflow ID from an external system)
     */
    externalId?: string;
    /**
     * Key-value pairs for categorization and filtering. Values are 0-63
     *  alphanumeric characters with "-", "_", or "." allowed between; keys
     *  follow the same shape and additionally accept an optional DNS-subdomain
     *  prefix (e.g. "cadenya.com/") of at most 253 characters.
     *  Examples: {"environment": "production", "team": "platform", "version": "v2"}
     */
    labels?: Record<string, string>;
}
export interface CreateRevisionRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * ID of the resource the change is proposed for.
     */
    resourceId: string;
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
    /**
     * The resource as the author wants it to be. The member that is set names
     *  the kind of resource. Its name, external ID, labels and spec are what an
     *  approval writes; its ID, timestamps and lifecycle state are ignored.
     */
    snapshot: RevisionSnapshot;
}
export interface CreateTelemetryDestinationRequest {
    /**
     * The workspace that will own the destination.
     */
    workspaceId?: string;
    metadata: CreateResourceMetadata;
    spec: TelemetryDestinationSpec;
}
export interface CreateToolRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Tool set ID. Accepts the canonical ts_… form or the
     *  external_id:<value> form.
     */
    toolSetId?: string;
    metadata: CreateResourceMetadata;
    spec: ToolSpec;
}
export interface CreateToolSetRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    metadata: CreateResourceMetadata;
    spec: ToolSetSpec;
}
export interface CreateToolSetRuleRequest {
    /**
     * The workspace that owns the tool set.
     */
    workspaceId?: string;
    /**
     * The tool set that will own this rule. Accepts the canonical id or the
     *  external_id:<value> form.
     */
    toolSetId?: string;
    /**
     * A short name for the rule. Unique within the tool set, ignoring case.
     */
    name: string;
    /**
     * Why the rule exists.
     */
    description?: string;
    /**
     * CEL expression over `tool`. Empty matches every tool in the set.
     */
    when?: string;
    /**
     * What the rule does to the tools it applies to.
     */
    actions?: ToolActions;
    /**
     * Create the rule switched off.
     */
    disabled?: boolean;
    /**
     * Zero-based place to insert the rule at. Rules at and after it move down
     *  by one. Omit to append the rule to the end of the list.
     */
    position?: number;
}
export interface CreateToolSetSecretRequest {
    /**
     * The workspace that owns the tool set.
     */
    workspaceId?: string;
    /**
     * The tool set that will own this secret. Accepts the canonical ts_… form
     *  or the external_id:<value> form.
     */
    toolSetId?: string;
    metadata: CreateResourceMetadata;
    spec: ToolSetSecretSpec;
}
export interface CreateTrustedEndpointRequest {
    metadata: CreateAccountResourceMetadata;
    spec: TrustedEndpointSpec;
}
export interface CreateUploadRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    metadata: CreateResourceMetadata;
    spec: UploadSpec;
}
/**
 * Create widget request.
 */
export interface CreateWidgetRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    metadata: CreateResourceMetadata;
    spec: WidgetSpec;
}
/**
 * Create widget session request.
 */
export interface CreateWidgetSessionRequest {
    /**
     * Workspace ID.
     */
    workspaceId: string;
    metadata?: CreateOperationMetadata;
    spec: WidgetSessionSpec;
    /**
     * Secrets to attach to the session.
     */
    secrets?: Array<CreateWidgetSessionRequest_Secret>;
}
/**
 * Whether the sub-agents a conversation starts receive a copy of this
 *  secret. Unset means none do. A value rotated by updating the session
 *  reaches the copies on the conversation's next turn.
 */
export type CreateWidgetSessionRequestSecretSubAgentInheritance = 'SUB_AGENT_INHERITANCE_NONE' | 'SUB_AGENT_INHERITANCE_DIRECT' | 'SUB_AGENT_INHERITANCE_ALL';
/**
 * Secret is a named credential attached to the session — typically a token
 *  the customer's backend minted for the visitor, so the agent acts against
 *  their API as that subject. Values are captured at the boundary and
 *  encrypted at rest; a remote secret keeps only its URL. Secrets are
 *  appended to every conversation the session creates (re-synced on each
 *  turn), and a value is never returned by any API. Session secrets take
 *  precedence over workspace and tool-set secrets of the same name.
 */
export interface CreateWidgetSessionRequest_Secret {
    name?: string;
    /**
     * The secret's value. Set exactly one of value or remote.
     */
    value?: string;
    /**
     * Whether the sub-agents a conversation starts receive a copy of this
     *  secret. Unset means none do. A value rotated by updating the session
     *  reaches the copies on the conversation's next turn.
     */
    subAgentInheritance?: CreateWidgetSessionRequestSecretSubAgentInheritance;
    /**
     * Fetch the value from a URL instead of storing it. Nothing is fetched
     *  when the session is minted. Each tool call in a conversation the session
     *  creates fetches it, and the request carries the session's tenant and
     *  subject, so the URL can return a token for this visitor. Set exactly one
     *  of value or remote.
     */
    remote?: RemoteSecretSource;
}
export interface CreateWorkspaceRequest {
    metadata: CreateAccountResourceMetadata;
    spec: WorkspaceSpec;
}
export interface CreateWorkspaceSecretRequest {
    /**
     * The workspace that will own this secret.
     */
    workspaceId?: string;
    metadata: CreateResourceMetadata;
    spec: WorkspaceSecretSpec;
}
/**
 * CredentialAPIKey carries a single bearer/header API key.
 */
export interface CredentialAPIKey {
    apiKey?: string;
}
/**
 * CredentialAWSAccessKey carries AWS SigV4 credentials. Optional presence is
 *  used by credential patches so omitted values remain unchanged.
 */
export interface CredentialAWSAccessKey {
    accessKeyId?: string;
    secretAccessKey?: string;
    sessionToken?: string;
}
/**
 * CredentialGoogleServiceAccount carries an in-memory Google service-account
 *  credential document.
 */
export interface CredentialGoogleServiceAccount {
    json?: string;
}
/**
 * CredentialHeaders carries arbitrary HTTP headers sent with every request to
 *  the provider (e.g. {"Authorization": "Bearer ...", "X-Api-Key": "..."}).
 */
export interface CredentialHeaders {
    headers?: Record<string, string>;
}
/**
 * Deactivate an active pool.
 */
export interface DeactivateAgentPoolRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * AgentPool ID. Accepts the canonical `apool_…` form or the `external_id:<value>` form.
     */
    id?: string;
}
/**
 * Delete tenant widget sessions response.
 */
export interface DeleteTenantWidgetSessionsResponse {
    /**
     * Number of sessions deleted.
     */
    sessionsDeleted: number;
    /**
     * Number of conversations (objectives) deleted along with the sessions.
     */
    objectivesDeleted: number;
}
export interface DenyToolCallRequest {
    workspaceId?: string;
    /**
     * The ID of the objective. Supports "external_id:" prefix for external IDs.
     */
    objectiveId?: string;
    /**
     * The ID of the tool call to deny
     */
    toolCallId?: string;
    /**
     * A memo to associate to the tool call denial. Use a memo to steer the LLM to a different decision or usage of the tool.
     */
    memo?: string;
}
export interface DisableAPIKeyRequest {
    /**
     * The API key to disable. Accepts the canonical `apikey_…` form or the `external_id:<value>` form.
     */
    id?: string;
}
export interface DisableAgentJudgeRequest {
    workspaceId?: string;
    agentId?: string;
    id?: string;
}
/**
 * Disable model request
 */
export interface DisableModelRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Model ID
     */
    id?: string;
}
export interface DisableTelemetryDestinationRequest {
    /**
     * The workspace the destination belongs to.
     */
    workspaceId?: string;
    /**
     * The destination to disable.
     */
    id?: string;
}
/**
 * EmailNotificationDestination sends the notification to one email address.
 */
export interface EmailNotificationDestination {
    /**
     * The address to send to. It must belong to a member of the workspace, and
     *  is checked again at delivery: a member who has since been removed is not
     *  sent anything.
     */
    address: string;
}
export interface EnableAPIKeyRequest {
    /**
     * The API key to enable. Accepts the canonical `apikey_…` form or the `external_id:<value>` form.
     */
    id?: string;
}
export interface EnableAgentJudgeRequest {
    workspaceId?: string;
    agentId?: string;
    id?: string;
}
/**
 * Enable model request
 */
export interface EnableModelRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Model ID
     */
    id?: string;
}
export interface EnableTelemetryDestinationRequest {
    /**
     * The workspace the destination belongs to.
     */
    workspaceId?: string;
    /**
     * The destination to enable.
     */
    id?: string;
}
export interface FeedbackJudgement {
    /**
     * Judge and rubric revision that produced this feedback.
     */
    judgeId?: string;
    revision?: string;
    /**
     * Level name from the rubric at the time of judgement.
     */
    levelName?: string;
    /**
     * Source window and inclusive objective event sequence used for scoring.
     */
    windowId?: string;
    cutoff?: number;
}
/**
 * FeedbackSubmitted reports that feedback was submitted for the objective. It
 *  is not part of the conversation: the model is never shown it. It can arrive
 *  long after the objective finished.
 */
export interface FeedbackSubmitted {
    /**
     * The feedback that was submitted.
     */
    feedbackId: string;
    /**
     * The score, from -1.0 (worst) through 0.0 (neutral) to 1.0 (best).
     */
    score: number;
    /**
     * The comment given with the score, if any.
     */
    comment?: string;
}
export interface GetObjectiveDiagnosticsResponse {
    /**
     * Context usage from the objective's most recent iteration.
     */
    diagnostics: ObjectiveDiagnostics;
}
export interface GetToolSetOpenAPISpecResponse {
    /**
     * The consumed OpenAPI specification as a JSON string.
     */
    spec: string;
}
/**
 * Contains an arbitrary serialized message along with a @type that describes the type of the serialized message.
 */
export interface GoogleProtobufAny {
    /**
     * The type of the serialized message.
     */
    '@type'?: string;
}
/**
 * InterruptObjectiveRequest stops a running objective without cancelling background agents.
 */
export interface InterruptObjectiveRequest {
    workspaceId?: string;
    /**
     * Supports the "external_id:" prefix.
     */
    objectiveId?: string;
}
export interface ListAIProviderKeysResponse {
    items: Array<AIProviderKey>;
    pagination?: Page;
}
export interface ListAPIKeysResponse {
    items: Array<APIKey>;
    pagination?: Page;
}
export interface ListAccountWorkspacesResponse {
    items: Array<Workspace>;
    pagination?: Page;
}
/**
 * Response for listing feedback across an agent.
 */
export interface ListAgentFeedbackResponse {
    items: Array<ObjectiveFeedback>;
    pagination?: Page;
}
export interface ListAgentJudgesResponse {
    items: Array<AgentJudge>;
    pagination?: Page;
}
/**
 * List agent pools response
 */
export interface ListAgentPoolsResponse {
    items: Array<AgentPool>;
    pagination?: Page;
}
/**
 * List agent schedules response.
 */
export interface ListAgentSchedulesResponse {
    items: Array<AgentSchedule>;
    pagination?: Page;
}
/**
 * List agent skills response.
 */
export interface ListAgentSkillsResponse {
    /**
     * Skills without their bodies.
     */
    items: Array<AgentSkill>;
    pagination?: Page;
}
/**
 * List agent variations response
 */
export interface ListAgentVariationsResponse {
    items: Array<AgentVariation>;
    pagination?: Page;
}
export interface ListAgentWebhookDeliveriesResponse {
    items: Array<WebhookDelivery>;
    pagination?: Page;
}
/**
 * List agents response
 */
export interface ListAgentsResponse {
    items: Array<Agent>;
    pagination?: Page;
}
export interface ListMemoryEntriesResponse {
    items: Array<MemoryEntry>;
    pagination?: Page;
}
export interface ListMemoryLayersResponse {
    items: Array<MemoryLayer>;
    pagination?: Page;
}
/**
 * List models response
 */
export interface ListModelsResponse {
    items: Array<Model>;
    pagination?: Page;
}
/**
 * ListObjectiveContextWindowsResponse is the response to a ListObjectiveContextWindowsRequest
 */
export interface ListObjectiveContextWindowsResponse {
    items: Array<ObjectiveContextWindow>;
    pagination?: Page;
}
export interface ListObjectiveElicitationsResponse {
    items: Array<ObjectiveElicitation>;
    pagination?: Page;
}
export interface ListObjectiveEventsResponse {
    items: Array<ObjectiveEvent>;
    pagination?: Page;
}
/**
 * Response for listing feedback
 */
export interface ListObjectiveFeedbackResponse {
    items: Array<ObjectiveFeedback>;
    pagination?: Page;
}
export interface ListObjectiveQueuedActionsResponse {
    /**
     * Queued actions in the order they were sent, oldest first.
     */
    items: Array<ObjectiveQueuedAction>;
    pagination?: Page;
}
export interface ListObjectiveSkillsResponse {
    items: Array<ObjectiveSkill>;
    pagination?: Page;
}
export interface ListObjectiveToolCallsResponse {
    items: Array<ObjectiveToolCall>;
    pagination?: Page;
}
export interface ListObjectiveToolsResponse {
    items: Array<ObjectiveTool>;
    pagination?: Page;
}
export interface ListObjectivesResponse {
    items: Array<Objective>;
    pagination?: Page;
}
export interface ListProfilesResponse {
    items: Array<Profile>;
    pagination?: Page;
}
export interface ListRevisionsResponse {
    /**
     * Revisions without their snapshots.
     */
    items: Array<Revision>;
    pagination?: Page;
}
export interface ListTelemetryDestinationsResponse {
    items: Array<TelemetryDestination>;
    pagination?: Page;
}
/**
 * List tenant subjects response.
 */
export interface ListTenantSubjectsResponse {
    items: Array<Subject>;
    pagination?: Page;
}
/**
 * List tenants response.
 */
export interface ListTenantsResponse {
    items: Array<Tenant>;
    pagination?: Page;
}
export interface ListToolSetEventsResponse {
    items: Array<ToolSetEvent>;
    pagination?: Page;
}
/**
 * A tool set holds a small, capped number of rules, so the list is returned
 *  whole, in evaluation order.
 */
export interface ListToolSetRulesResponse {
    items: Array<ToolRule>;
    pagination?: Page;
}
export interface ListToolSetSecretsResponse {
    items: Array<ToolSetSecret>;
    pagination?: Page;
}
/**
 * List tool set skills response.
 */
export interface ListToolSetSkillsResponse {
    items: Array<ToolSetSkill>;
    pagination?: Page;
}
export interface ListToolSetUsageResponse {
    items: Array<ToolSetUsage>;
    pagination?: Page;
}
export interface ListToolSetsResponse {
    items: Array<ToolSet>;
    pagination?: Page;
}
export interface ListToolsResponse {
    items: Array<Tool>;
    pagination?: Page;
}
export interface ListTrustedEndpointsResponse {
    items: Array<TrustedEndpoint>;
    pagination?: Page;
}
/**
 * List widget sessions response.
 */
export interface ListWidgetSessionsResponse {
    items: Array<WidgetSession>;
    pagination?: Page;
}
/**
 * List widgets response.
 */
export interface ListWidgetsResponse {
    items: Array<Widget>;
    pagination?: Page;
}
export interface ListWorkspaceMembersResponse {
    items: Array<WorkspaceMember>;
    pagination?: Page;
}
export interface ListWorkspaceSecretsResponse {
    items: Array<WorkspaceSecret>;
    pagination?: Page;
}
export interface ListWorkspacesResponse {
    items: Array<Workspace>;
    pagination?: Page;
}
/**
 * Behavior hints synced from the MCP server's tool definition
 *  (ToolAnnotations in the MCP specification). All hints are advisory:
 *  servers are not required to send them, and clients should not rely
 *  on them for security decisions. Absent hints keep the MCP spec
 *  defaults (destructiveHint and openWorldHint default to true;
 *  readOnlyHint and idempotentHint default to false).
 */
export interface MCP_Annotations {
    /**
     * A human-readable title for the tool.
     */
    title?: string;
    /**
     * If true, the tool does not modify its environment.
     */
    readOnlyHint?: boolean;
    /**
     * If true, the tool may perform destructive updates to its environment.
     *  Only meaningful when read_only_hint is false.
     */
    destructiveHint?: boolean;
    /**
     * If true, calling the tool repeatedly with the same arguments has no
     *  additional effect. Only meaningful when read_only_hint is false.
     */
    idempotentHint?: boolean;
    /**
     * If true, the tool may interact with an "open world" of external
     *  entities (e.g. web search); if false, its domain is closed.
     */
    openWorldHint?: boolean;
}
/**
 * MemoryEntry is a single keyed value within a MemoryLayer. Entries are
 *  addressed by their key, which follows the S3 object key safe-character
 *  convention (see MemoryEntrySpec.key for the full rule). Keys are unique
 *  within a single layer; the same key may appear in multiple layers, in which
 *  case the cascade walk determines which one wins for a given objective (most
 *  specific layer first).
 *
 *  MemoryEntry is the summary shape, returned by ListMemoryEntries. It does
 *  not carry the entry body — callers that need the body must fetch the entry
 *  individually via GetMemoryEntry, which returns a MemoryEntryDetail.
 */
export interface MemoryEntry {
    metadata: ResourceMetadata;
    spec: MemoryEntrySpec;
    /**
     * Details the server derives. Output only.
     */
    info: MemoryEntryInfo;
}
/**
 * MemoryEntryCreateSpec is the input shape for CreateMemoryEntry. It accepts
 *  either inline content or a reference to a completed Upload; exactly one of
 *  the two must be set.
 */
export type MemoryEntryCreateSpec = MemoryEntryCreateSpec_Content | MemoryEntryCreateSpec_UploadId;
/**
 * MemoryEntryDetail is the full representation of an entry, including the
 *  resolved content body. Returned by GetMemoryEntry, CreateMemoryEntry, and
 *  UpdateMemoryEntry.
 */
export interface MemoryEntryDetail {
    metadata: ResourceMetadata;
    spec: MemoryEntrySpec;
    /**
     * Details the server derives. Output only.
     */
    info: MemoryEntryInfo;
    /**
     * The resolved body of the entry. For entries created or updated via an
     *  upload_id, this is the ingested content, not the original upload handle.
     *  May be empty; an entry with only a key and description is valid.
     */
    content: string;
}
export interface MemoryEntryInfo {
    /**
     * The layer this entry belongs to.
     */
    memoryLayer?: ResourceMetadata;
    createdBy?: Profile;
}
/**
 * MemoryEntrySpec is the metadata portion of an entry — the fields that
 *  identify and describe it, without the body. It appears on both the summary
 *  (MemoryEntry) and detail (MemoryEntryDetail) views.
 */
export interface MemoryEntrySpec {
    /**
     * The lookup key for this entry within its layer. Must conform to the S3
     *  object key safe-characters spec: ASCII alphanumerics and the special
     *  characters !, -, _, ., *, ', (, ), and /. Forward slashes may be used to
     *  suggest hierarchy (e.g., "customers/acme/preferences"), but lookups are flat
     *  — the key is a single opaque string, not a path.
     *
     *  Additional rules enforced by the service:
     *    - May not begin or end with /
     *    - May not contain consecutive slashes (//)
     *    - May not begin with reserved prefixes (cadenya/, system/)
     *    - Case-sensitive
     *    - Unique within the parent layer
     *
     *  The key is what the model passes to get_memory to load the entry's
     *  content.
     */
    key: string;
    /**
     * One-line summary of the entry, listed next to its key in the memory the
     *  model is shown. The model uses it to decide whether to load the body, so
     *  it should be written for the model as the audience.
     */
    description: string;
}
/**
 * MemoryEntryUpdateSpec is the input shape for UpdateMemoryEntry. Fields
 *  present in the request's update_mask are applied; unset fields are left
 *  alone. The source oneof is optional for updates — omit it to leave the
 *  body untouched, or set exactly one branch to replace it.
 */
export interface MemoryEntryUpdateSpec {
    key?: string;
    description?: string;
    content?: string;
    uploadId?: string;
}
/**
 * MemoryLayer is a named container of memory entries that can be composed into
 *  an objective's memory cascade. A layer belongs to an agent and can be narrowed
 *  to a tenant, a subject and an episodic key.
 *
 *  See "Memory cascade composition" above for how layers compose at lookup time.
 */
export interface MemoryLayer {
    metadata: ResourceMetadata;
    spec: MemoryLayerSpec;
    /**
     * Details the server derives. Output only.
     */
    info: MemoryLayerInfo;
}
export interface MemoryLayerInfo {
    /**
     * Number of entries currently in this layer.
     */
    entryCount: number;
    createdBy?: Profile;
    /**
     * Timestamp of the most recent objective that resolved against this layer.
     *  Useful for surfacing unused layers in the dashboard.
     */
    lastUsedAt?: string;
    /**
     * For episodic layers, the metadata of the agent the layer belongs to
     *  (resolved from MemoryLayerSpec.agent_id). Unset for non-episodic layers.
     */
    agent?: ResourceMetadata;
    /**
     * The tenant this layer belongs to (resolved from MemoryLayerSpec.tenant_id).
     */
    tenant?: TenantReference;
    /**
     * The subject this layer belongs to (resolved from
     *  MemoryLayerSpec.subject_id).
     */
    subject?: SubjectReference;
}
export interface MemoryLayerSpec {
    /**
     * Human-readable description of the layer's purpose. Layers the runtime
     *  creates have a generated description.
     */
    description?: string;
    /**
     * For layers with a finite lifetime, the time at which the layer becomes
     *  eligible for cleanup. Set by the system from the agent's
     *  episodic_memory_ttl; unset for persistent layers.
     */
    expiresAt?: string;
    /**
     * The agent this memory belongs to. Required on create, where it accepts
     *  the canonical agent_… ID or external_id:<value>; reads return the
     *  canonical ID. Cannot be changed. Empty only on layers created before
     *  layers belonged to agents; no objective reads those by scope.
     */
    agentId: string;
    /**
     * Separates several layers of the same agent, tenant and subject. An
     *  objective created with this episodic_memory key reads and writes the
     *  layer; a layer with no key is read by every objective in its scope.
     *  Optional on create; cannot be changed.
     */
    episodicKey: string;
    /**
     * The tenant this layer is narrowed to: asserted on CreateMemoryLayerRequest,
     *  or on the objective the runtime created the layer for. Unset when none was
     *  asserted. The same key under different tenants never shares memory.
     */
    tenantId?: string;
    /**
     * The subject (person within the tenant) this layer is narrowed to, asserted
     *  the same way as tenant_id. Unset when none was asserted.
     */
    subjectId?: string;
}
/**
 * MemoryRead is emitted each time the agent resolves a key against the
 *  memory cascade and loads an entry. Lookups that miss (key not found in
 *  any layer) do not emit this event.
 */
export interface MemoryRead {
    /**
     * Human-readable description of the read, set by the runtime. For
     *  example: "Loaded skill", "Resolved context key". Not machine-parsed;
     *  intended for UI display alongside the other events in an objective's
     *  timeline.
     */
    message: string;
    /**
     * The layer the entry resolved to. The top-most layer that contained
     *  the key — other layers beneath it that also contained the key are
     *  shadowed and not referenced here.
     */
    memoryLayerId: string;
    /**
     * The specific entry that was read.
     */
    memoryEntryId: string;
}
/**
 * MemoryReference identifies a memory layer or a specific entry within
 *  one, for composition into a memory cascade. Used on objectives (where
 *  entry pinning is permitted).
 *
 *  memory_layer_id accepts both the canonical form (memlyr_…) and the
 *  external-id form (external_id:my-custom-id). The same applies to
 *  memory_entry_id when set.
 */
export interface MemoryReference {
    memoryLayerId: string;
    /**
     * When set, inserts only this entry from memory_layer_id into the cascade —
     *  behaves as a single-entry layer (only this key resolves at this
     *  position). The entry must belong to memory_layer_id; mismatches are
     *  rejected with InvalidArgument.
     */
    memoryEntryId?: string;
}
/**
 * Whether the model is usable in this workspace. Output only. Use the
 *  :enable and :disable actions to transition.
 */
export type ModelState = 'STATE_UNSPECIFIED' | 'STATE_ENABLED' | 'STATE_DISABLED';
/**
 * Where this definition came from. Output only; set at creation. Synced
 *  models reject edits to metadata.name and spec, manually entered models
 *  accept them.
 */
export type ModelProvenance = 'PROVENANCE_UNSPECIFIED' | 'PROVENANCE_SYNCED_FROM_PROVIDER' | 'PROVENANCE_MANUALLY_ENTERED';
export interface Model {
    /**
     * Resource metadata
     */
    metadata: ResourceMetadata;
    /**
     * Model specification
     */
    spec: ModelSpec;
    /**
     * Server-populated info (e.g. the AI provider this model routes through).
     *  Populated on reads when requested; see ListModelsRequest.include_info.
     */
    info?: ModelInfo;
    /**
     * Whether the model is usable in this workspace. Output only. Use the
     *  :enable and :disable actions to transition.
     */
    state: ModelState;
    /**
     * Where this definition came from. Output only; set at creation. Synced
     *  models reject edits to metadata.name and spec, manually entered models
     *  accept them.
     */
    provenance: ModelProvenance;
    /**
     * Customer price overrides. Output only here; set through UpdateModel with
     *  pricing_override.* mask paths. When an override is present, spec's price
     *  fields already reflect it (they are the effective prices).
     */
    pricingOverride?: ModelPricingOverride;
    /**
     * The rates before any customer override: the catalog rate for a synced
     *  model, the entered rate for a manually entered one. Output only. When a
     *  side matches the spec price, an override may still be present; inspect
     *  pricing_override field presence to determine whether an override is set.
     */
    basePricing: ModelBasePricing;
}
/**
 * ModelBasePricing is a model's default rates in cents per million tokens,
 *  unaffected by pricing overrides. Zero means the rate is not known.
 */
export interface ModelBasePricing {
    /**
     * Default input token rate, in cents per million tokens.
     */
    inputPricePerMillionTokens: string;
    /**
     * Default output token rate, in cents per million tokens.
     */
    outputPricePerMillionTokens: string;
    /**
     * Default cached input token rate, in cents per million tokens.
     */
    cachedInputPricePerMillionTokens: string;
}
/**
 * ModelInfo carries server-derived, read-only details about a model.
 */
export interface ModelInfo {
    /**
     * The AI provider key powering this model, embedded so clients can read the
     *  provider, key name, and promotional status (info.is_promotional) without a
     *  second lookup. The key's model counts are not populated here; use the AI
     *  provider key endpoints for those.
     */
    aiProviderKey?: AIProviderKey;
    /**
     * Number of agent variations currently provisioned on this model. Useful for
     *  previewing how many variations a swap would affect.
     */
    agentVariationCount: number;
    /**
     * Represents the last time this model was used in an agent objective
     */
    lastUsedAt?: string;
}
/**
 * ModelPricingOverride replaces the catalog prices for a model. Each field is
 *  independent: an absent field keeps the catalog price, a present field (zero
 *  included) replaces it. Prices are cents per million tokens.
 */
export interface ModelPricingOverride {
    /**
     * Override for input token price, in cents per million tokens.
     */
    inputPricePerMillionTokens?: string;
    /**
     * Override for output token price, in cents per million tokens.
     */
    outputPricePerMillionTokens?: string;
    /**
     * Override for cached input token price, in cents per million tokens.
     */
    cachedInputPricePerMillionTokens?: string;
}
/**
 * Defaults to TYPE_LLM. Only language models can run agent variations.
 */
export type ModelSpecType = 'TYPE_UNSPECIFIED' | 'TYPE_LLM' | 'TYPE_DECISION';
export interface ModelSpec {
    /**
     * Defaults to TYPE_LLM. Only language models can run agent variations.
     */
    type?: ModelSpecType;
    /**
     * The model provider (e.g., "anthropic", "openai", "google")
     */
    provider: string;
    /**
     * The model family (e.g., "claude-sonnet-4.6", "gpt-5.4", "gemini-2.5-flash")
     */
    family: string;
    /**
     * Maximum input tokens. Required for LLMs, zero if unknown for decision models.
     */
    maxInputTokens: number;
    /**
     * Maximum output tokens. Required for LLMs, zero if unused for decision models.
     */
    maxOutputTokens: number;
    /**
     * Cost per million input tokens in cents (e.g., 300 = $3.00). On reads this
     *  is the effective price: the catalog price unless
     *  Model.pricing_override replaces it. Writes only apply to manually
     *  entered models; use UpdateModel's pricing_override paths to override a
     *  synced model's price.
     */
    inputPricePerMillionTokens: string;
    /**
     * Cost per million output tokens in cents (e.g., 1500 = $15.00). Effective
     *  price on reads, see input_price_per_million_tokens.
     */
    outputPricePerMillionTokens: string;
    /**
     * Cost per million input tokens served from the provider's prompt cache, in
     *  cents (e.g., 30 = $0.30). Cached tokens are a subset of the input tokens
     *  and are billed at this rate instead of the input rate. Zero means the rate
     *  is not known and cached tokens are costed at the input rate. Effective
     *  price on reads, see input_price_per_million_tokens.
     */
    cachedInputPricePerMillionTokens?: string;
    /**
     * The inference knobs this model supports. Catalog data; drives which
     *  ModelConfig fields a variation on this model may set. Reasoning support
     *  (and its mode) lives here too, as the "reasoning" capability.
     */
    capabilities: Array<ModelSpec_Capability>;
    /**
     * The identifier the provider expects in inference requests, exactly as the
     *  provider spells it: an OpenAI model name, a Vertex publisher model
     *  resource, a Bedrock inference-profile ID or ARN, or an OpenAI-compatible
     *  endpoint's model ID. Distinct from metadata.external_id, which is
     *  Cadenya's slug. Language models are verified with a minimal completion
     *  on creation and whenever the identifier changes.
     */
    providerModelId: string;
}
/**
 * Capability describes one inference knob or behavior this model supports,
 *  with any model-specific parameters for it. A variation's ModelConfig may
 *  only set a knob whose capability is listed on the model's spec.
 */
export type ModelSpec_Capability = ModelSpec_Capability_Temperature | ModelSpec_Capability_TopP | ModelSpec_Capability_TopK | ModelSpec_Capability_StopSequences | ModelSpec_Capability_MaxOutputTokens | ModelSpec_Capability_Reasoning | ModelSpec_Capability_Caching | ModelSpec_Capability_Streaming | ModelSpec_Capability_MidConversationTools | ModelSpec_Capability_StructuredOutput;
export type NoticeLevel = 'LEVEL_UNSPECIFIED' | 'LEVEL_INFO' | 'LEVEL_WARN';
/**
 * Notice is a non-terminal event emitted by the runtime when something
 *  noteworthy but non-fatal happens during an objective — for example a
 *  just-in-time tool set failing to load, or a previously loaded tool being
 *  dropped because it was archived. Notices carry no structured payload; they
 *  exist to make the objective timeline self-explanatory.
 */
export interface Notice {
    level: NoticeLevel;
    /**
     * Human-readable description of what happened.
     */
    message: string;
    /**
     * Stable machine-readable identifier for the notice kind (for example
     *  "tool_set_load_failed", "tool_archived"). Clients can switch on it or use
     *  it as an i18n key; the message is the English fallback.
     */
    key: string;
}
/**
 * A NotificationDestination is one place a notification is delivered. Each
 *  destination is delivered to and retried on its own, so one that fails does
 *  not hold back the others.
 */
export type NotificationDestination = NotificationDestination_Email;
/**
 * The current lifecycle state of the objective.
 */
export type ObjectiveState = 'OBJECTIVE_STATE_UNSPECIFIED' | 'OBJECTIVE_STATE_PENDING' | 'OBJECTIVE_STATE_RUNNING' | 'OBJECTIVE_STATE_WAITING' | 'OBJECTIVE_STATE_FAILED' | 'OBJECTIVE_STATE_CANCELLED' | 'OBJECTIVE_STATE_FINALIZED' | 'OBJECTIVE_STATE_TIMED_OUT' | 'OBJECTIVE_STATE_INTERRUPTING' | 'OBJECTIVE_STATE_IDLE';
/**
 * How far this objective's pinned parameters and system prompt data travel
 *  down its sub-agent tree. See CreateObjectiveRequest.sub_agent_inheritance.
 */
export type ObjectiveSubAgentInheritance = 'SUB_AGENT_INHERITANCE_NONE' | 'SUB_AGENT_INHERITANCE_DIRECT' | 'SUB_AGENT_INHERITANCE_ALL';
/**
 * Objective is the data for an objective. It contains the snapshotted fields for the selected agent and variation. Secrets are returned
 *  only with their names, and the output definition is copied from the agent's configuration.
 */
export interface Objective {
    metadata: OperationMetadata;
    /**
     * The snapshot of the agent and the variation selected (either explicitly or by sampling) will be set here. Cadenya stores
     *  the point-in-time snapshot of the configuration used to start an objective and maintains it throughout the entire lifecycle
     *  so that changes to agents and variations in the middle of a cycle don't impact the objective itself
     */
    configSnapshot: ObjectiveConfigSnapshot;
    /**
     * The current lifecycle state of the objective.
     */
    state: ObjectiveState;
    /**
     * Optional human-readable detail about the current state (e.g. a failure reason).
     */
    stateMessage: string;
    /**
     * Read-only aggregated info about this objective's execution
     */
    info?: ObjectiveInfo;
    /**
     * The rendered system prompt snapshotted at creation, from the variation's
     *  template or the caller's system_prompt override.
     */
    systemPrompt: string;
    /**
     * The first user message in the LLM chat history, either provided explicitly at
     *  creation or rendered from the variation's first_user_message_template.
     */
    firstUserMessage: string;
    /**
     * A parent objective means the objective was spawned off using a separate agent to complete an objective
     */
    parentObjectiveId: string;
    /**
     * Secrets that can be used in the headers for tool calls using the secret interpolation format.
     */
    secrets: Array<Objective_Secret>;
    /**
     * Arbitrary data rendered into the variation's system_prompt_template
     */
    systemPromptData?: Record<string, unknown>;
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
    memoryCascade: Array<MemoryReference>;
    /**
     * The output of the objective, populated when the objective completes. Will match the schema of output_json_schema or output_json_inferred.
     *  This will only be set if the state of the objective is set to OBJECTIVE_STATE_FINALIZED
     */
    output?: Record<string, unknown>;
    /**
     * Arbitrary data rendered into the variation's first_user_message_template
     */
    firstUserMessageData?: Record<string, unknown>;
    /**
     * If the agent variation that is selected has episodic memory enabled, then this key is used to create/update a memory layer
     *  specific to the episodic memory. The layer may have a TTL configured by the variation.
     */
    episodicMemory?: ObjectiveEpisodicConfig;
    /**
     * Parameters forced onto this objective's tool calls, as provided at
     *  creation. See CreateObjectiveRequest.pinned_parameters for semantics.
     */
    pinnedParameters: Record<string, string>;
    /**
     * Whether the caller replaced the selected variation's system prompt template.
     */
    systemPromptOverridden: boolean;
    /**
     * How far this objective's pinned parameters and system prompt data travel
     *  down its sub-agent tree. See CreateObjectiveRequest.sub_agent_inheritance.
     */
    subAgentInheritance?: ObjectiveSubAgentInheritance;
    /**
     * Set on a sub-agent that a skill started: the parent objective's skill
     *  whose body is this objective's system prompt.
     */
    spawningSkillId?: string;
    /**
     * Set on a sub-agent: the parent objective's tool call that started it.
     *  It matches tool_call_id on the parent's SubAgentSpawned event.
     */
    parentToolCallId?: string;
    /**
     * The caller's trace context the objective was created with. A sub-agent
     *  carries its root objective's.
     */
    tracingContext?: TracingContext;
}
/**
 * ObjectiveCancelled is the terminal event written when an objective is
 *  cancelled. After this event, the objective is super-terminal: no further
 *  iterations, compaction, or continuation are permitted.
 */
export interface ObjectiveCancelled {
    /**
     * Optional human-readable note recorded at cancel time. Today the workflow
     *  sets "Cancelled" but this field leaves room for richer reasons (e.g.
     *  "Cancelled by user", "Cancelled by schedule sweep", "Credit balance exhausted").
     */
    message: string;
}
/**
 * ObjectiveConfigSnapshot is the point-in-time snapshot of the agent, variation, and
 *  (when applicable) schedule that an objective was started with.
 */
export interface ObjectiveConfigSnapshot {
    agent: Agent;
    agentVariation: AgentVariation;
    agentSchedule?: AgentSchedule;
}
/**
 * ObjectiveContextWindow is a window of chat completions that is grouped together to prevent context-window overflows. Context windows also allow
 *  agents to compact their windows and carry on into a new one.
 */
export interface ObjectiveContextWindow {
    metadata: OperationMetadata;
    data: ObjectiveContextWindowData;
    info?: ObjectiveContextWindowInfo;
}
export interface ObjectiveContextWindowData {
    /**
     * The objective's ID that this window belongs to
     */
    objectiveId: string;
    /**
     * sequence is a numeric representation of which context window this is. Sequences are useful to perform a max(sequence) on in order
     *  to calculate how many context windows an objective has.
     */
    sequence: number;
    /**
     * A calculated value for how many prompt tokens (input tokens) have been used in this context window
     */
    promptTokens: number;
    /**
     * A calculated value for how many completion tokens (output tokens) have been used in this context window
     */
    completionTokens: number;
    /**
     * The instructions for this window to continue from a previous window's chat history.
     */
    previousWindowContinueInstructions: string;
}
export interface ObjectiveContextWindowInfo {
    objective?: OperationMetadata;
    createdBy?: Profile;
}
/**
 * Context-usage breakdown measured for a single iteration at request-assembly
 *  time. It reports how much of the context window each component occupies so
 *  tool parameters, memory cascades, and prompts can be tuned against real
 *  token usage.
 */
export interface ObjectiveDiagnostics {
    /**
     * Measured character lengths per context component.
     */
    contextLengths: ContextLengths;
    /**
     * Input tokens reported by the LLM provider for the iteration's completion.
     */
    inputTokens: number;
    /**
     * The portion of input_tokens served from the provider's prompt cache.
     *  Lets clients distinguish "big but cached" from "big and paid fresh
     *  every iteration".
     */
    cachedInputTokens: number;
}
export type ObjectiveElicitationState = 'OBJECTIVE_ELICITATION_STATE_UNSPECIFIED' | 'OBJECTIVE_ELICITATION_STATE_CREATED' | 'OBJECTIVE_ELICITATION_STATE_PENDING' | 'OBJECTIVE_ELICITATION_STATE_RESPONDED' | 'OBJECTIVE_ELICITATION_STATE_EXPIRED' | 'OBJECTIVE_ELICITATION_STATE_CANCELLED';
/**
 * ObjectiveElicitation is one request for input that a tool's server made
 *  while a tool call was running. The tool call waits until every elicitation
 *  of its current turn has a response, then runs again with the responses.
 */
export interface ObjectiveElicitation {
    metadata: OperationMetadata;
    data: ObjectiveElicitationData;
    state: ObjectiveElicitationState;
    /**
     * The response, set once the elicitation is responded.
     */
    response?: ObjectiveElicitationResponse;
    info?: ObjectiveElicitationInfo;
}
export type ObjectiveElicitationDataMode = 'ELICITATION_MODE_UNSPECIFIED' | 'ELICITATION_MODE_FORM';
/**
 * ObjectiveElicitationData is the request as the tool's server sent it.
 */
export interface ObjectiveElicitationData {
    /**
     * The tool call that is waiting on this elicitation.
     */
    toolCallId: string;
    /**
     * Which round of the tool call this elicitation belongs to, starting at 1.
     *  A server may ask again after it receives the responses of a round.
     */
    turnSequence: number;
    /**
     * The server's own identifier for this request within its round.
     */
    requestKey: string;
    mode: ObjectiveElicitationDataMode;
    /**
     * The server's prompt to show the responder.
     */
    message: string;
    /**
     * A JSON schema of the input to collect. It has top-level properties only.
     */
    requestedSchema?: Record<string, unknown>;
}
/**
 * ObjectiveElicitationInfo holds the timestamps of the elicitation's lifecycle.
 */
export interface ObjectiveElicitationInfo {
    /**
     * When the elicitation became open for a response.
     */
    openedAt?: string;
    /**
     * When the response was recorded.
     */
    respondedAt?: string;
    /**
     * When the elicitation expires if it has no response.
     */
    expiresAt?: string;
}
export type ObjectiveElicitationResponseAction = 'ELICITATION_ACTION_UNSPECIFIED' | 'ELICITATION_ACTION_ACCEPT' | 'ELICITATION_ACTION_DECLINE' | 'ELICITATION_ACTION_CANCEL';
/**
 * ObjectiveElicitationResponse is what the responder chose and submitted.
 */
export interface ObjectiveElicitationResponse {
    action: ObjectiveElicitationResponseAction;
    /**
     * The submitted input. Set only when action is ELICITATION_ACTION_ACCEPT.
     */
    content?: Record<string, unknown>;
    /**
     * The profile that responded.
     */
    respondedBy?: Profile;
}
/**
 * Episodic is used to configure the episodic memory for the objective
 */
export interface ObjectiveEpisodicConfig {
    /**
     * The caller-supplied episodic key. Objectives created with the same key
     *  (for the same agent, tenant and subject) share one episodic memory layer.
     *  Empty on a response when the agent's always_include_subject_memories let
     *  the objective rely on its subject instead of a key.
     */
    key: string;
    /**
     * The episodic memory layer resolved (created or reused) for this
     *  objective's key, or for its subject when no key was given. The agent's
     *  store_memory writes go here. Populated by the system at objective creation.
     */
    memoryLayerId: string;
    /**
     * Layers loaded because the agent has always_include_subject_memories on and
     *  the objective asserted a subject: the subject's layers, then its tenant's
     *  layers that have no subject, in resolution order and excluding
     *  memory_layer_id. They sit after Objective.memory_cascade and before the
     *  variation's layers in effective_memory_cascade. Snapshotted at creation,
     *  and capped at 25 layers.
     */
    includedMemoryLayerIds?: Array<string>;
}
export interface ObjectiveError {
    type: string;
    message: string;
}
export interface ObjectiveEvent {
    /**
     * Durable events use objevt_ IDs, the only IDs accepted as reconnect
     *  cursors. Live-only heartbeats use hb_ IDs and live-only text deltas use
     *  dlt_ IDs; neither has an SSE id: field.
     */
    metadata: OperationMetadata;
    data: ObjectiveEventData;
    contextWindowId: string;
    info?: ObjectiveEventInfo;
    /**
     * Elapsed time of the work this event records, when it is known at
     *  write time (e.g. assistant message generation, tool execution for
     *  result/error events). Unset means the event is instantaneous or the
     *  duration is not measurable. Serialized as a canonical duration
     *  string (e.g. "4.1s"). Always set together with started_at.
     */
    duration?: string;
    /**
     * When the work this event records began. Set together with duration,
     *  so the work interval is [started_at, started_at + duration]. The
     *  event's created_at remains the time the event was persisted.
     */
    startedAt?: string;
    /**
     * The event's commit-ordered position in its objective, starting at 1.
     *  Sequences are per objective and gapless. History and stream backlogs
     *  return events in sequence order. Unset on live-only heartbeats.
     */
    sequence?: number;
    /**
     * ID of the agent loop iteration that produced this event. Events that
     *  share it belong together: an assistant message, its reasoning, and
     *  every event of the tool calls it requested. Unset on events no
     *  iteration produced, such as user messages and state changes, and on
     *  events recorded before this field existed.
     */
    iterationId?: string;
}
export type ObjectiveEventData = ObjectiveEventData_UserMessage | ObjectiveEventData_ToolApprovalRequested | ObjectiveEventData_ToolApproved | ObjectiveEventData_ToolDenied | ObjectiveEventData_ToolCalled | ObjectiveEventData_Error | ObjectiveEventData_AssistantMessage | ObjectiveEventData_ToolResult | ObjectiveEventData_ToolError | ObjectiveEventData_ContextWindowCompacted | ObjectiveEventData_MemoryRead | ObjectiveEventData_Cancelled | ObjectiveEventData_SubAgentSpawned | ObjectiveEventData_SubAgentUpdated | ObjectiveEventData_Finalized | ObjectiveEventData_Notice | ObjectiveEventData_TimedOut | ObjectiveEventData_Reasoning | ObjectiveEventData_StateChanged | ObjectiveEventData_Heartbeat | ObjectiveEventData_Interrupted | ObjectiveEventData_AssistantMessageDelta | ObjectiveEventData_ReasoningDelta | ObjectiveEventData_ToolElicitationRequested | ObjectiveEventData_ToolElicitationResponded | ObjectiveEventData_ToolTaskStarted | ObjectiveEventData_ToolTaskFinished | ObjectiveEventData_SkillInvoked | ObjectiveEventData_FeedbackSubmitted;
export interface ObjectiveEventInfo {
    objective?: OperationMetadata;
    createdBy: Profile;
}
/**
 * ObjectiveFeedback represents feedback submitted for an objective's execution.
 *  Feedback is used to score agent variations and improve agent performance over time.
 */
export interface ObjectiveFeedback {
    metadata: OperationMetadata;
    data: ObjectiveFeedbackData;
    info: ObjectiveFeedbackInfo;
}
export interface ObjectiveFeedbackData {
    /**
     * A score between -1.0 and 1.0 representing the quality of the objective's execution.
     *  -1.0 is the worst possible score, 0.0 is neutral, and 1.0 is the best.
     */
    score?: number;
    /**
     * Optional human-readable comment explaining the feedback
     */
    comment?: string;
}
export interface ObjectiveFeedbackInfo {
    /**
     * Present for scored judge feedback when include_info is requested.
     */
    judgement?: FeedbackJudgement;
    reviewable?: boolean;
    /**
     * The profile that submitted the feedback
     */
    submittedBy: Profile;
    /**
     * The objective the feedback was submitted for.
     */
    objective?: BareMetadata;
    /**
     * The agent variation that executed the objective this feedback is about.
     */
    agentVariation?: BareMetadata;
}
/**
 * ObjectiveFinalized is the terminal event written when an objective is
 *  finalized. After this event, the objective is super-terminal: no further
 *  iterations, compaction, or continuation are permitted.
 */
export interface ObjectiveFinalized {
    /**
     * If the objective was created with an output schema, and the agent
     *  successfully completed the objective, this field will contain the
     *  structured output of the objective.
     */
    output?: Record<string, unknown>;
}
/**
 * ObjectiveHeartbeat reports recent execution liveness. It is transient:
 *  delivered only on live streams, never stored in event history or delivered
 *  to webhooks. Its hb_ event ID is not a reconnect cursor. Heartbeats do not
 *  change objective state or promise progress from the model.
 */
export interface ObjectiveHeartbeat {
    /**
     * The objective's latest committed event sequence when the pulse was
     *  emitted. A stream that has not yet delivered this sequence is missing
     *  events and reads them from history.
     */
    lastSequence?: number;
}
/**
 * ObjectiveInfo provides read-only aggregated statistics about an objective's execution
 */
export interface ObjectiveInfo {
    /**
     * Total number of events generated during this objective's execution
     */
    totalEvents: number;
    /**
     * Total number of tool calls made during execution
     */
    totalToolCalls: number;
    /**
     * Total input tokens consumed across all LLM completions across all context windows
     */
    totalInputTokens: number;
    /**
     * Total output tokens generated across all LLM completions across all context windows
     */
    totalOutputTokens: number;
    /**
     * Total number of context windows that this objective has generated
     */
    totalContextWindows: number;
    totalIterations: number;
    createdBy: Profile;
    /**
     * The effective memory cascade at objective creation time: the
     *  episodic layer (when present), then Objective.memory_cascade, then the
     *  subject and tenant layers in episodic_memory.included_memory_layer_ids,
     *  then the variation's baseline layers by ascending position. Order is
     *  resolution order — index 0 is the most specific and is consulted
     *  first; the first layer containing a key wins. Returned on reads so
     *  clients can see exactly what the objective resolves against without
     *  re-joining variation state.
     */
    effectiveMemoryCascade: Array<MemoryReference>;
    /**
     * Agent details (not snapshotted).
     */
    agent: ResourceMetadata;
    /**
     * Agent variation details (not snapshotted).
     */
    agentVariation: ResourceMetadata;
    /**
     * ID of the objective's current (most recent) context window. Hydrated on
     *  demand; empty when the objective has not yet produced a context window.
     */
    currentContextWindowId: string;
    /**
     * The tenant this objective is associated with, when one was asserted at
     *  creation (directly or via a widget session).
     */
    tenant?: TenantReference;
    /**
     * The subject (person within the tenant) this objective is associated
     *  with, when one was asserted at creation.
     */
    subject?: SubjectReference;
    /**
     * The widget this objective's conversation ran through, when it was
     *  created via a widget session.
     */
    widget?: BareMetadata;
}
/**
 * ObjectiveInterrupted confirms that foreground execution stopped and the objective is waiting.
 */
export interface ObjectiveInterrupted {
    message: string;
}
export type ObjectiveQueuedActionState = 'STATE_UNSPECIFIED' | 'STATE_QUEUED' | 'STATE_SENT' | 'STATE_REMOVED' | 'STATE_DISCARDED';
/**
 * ObjectiveQueuedAction is work sent to an objective while its agent loop was
 *  busy. The agent picks queued actions up in order at the next boundary where
 *  it can act on them: after its current tool calls settle, before its next
 *  assistant turn. Until then a queued action can be removed and the agent never
 *  learns about it.
 */
export interface ObjectiveQueuedAction {
    metadata: OperationMetadata;
    /**
     * The objective this action was sent to.
     */
    objectiveId: string;
    data: ObjectiveQueuedActionData;
    state: ObjectiveQueuedActionState;
    /**
     * When the agent loop picked the action up. Unset until the action is sent.
     */
    sentAt?: string;
    /**
     * The conversation event a sent user message became. Unset for other
     *  actions and for user messages that have not been sent.
     */
    objectiveEventId?: string;
}
/**
 * ObjectiveQueuedActionData is the action to perform.
 */
export type ObjectiveQueuedActionData = ObjectiveQueuedActionData_UserMessage | ObjectiveQueuedActionData_Compaction | ObjectiveQueuedActionData_SubAgentUpdated;
/**
 * ObjectiveSkill is a skill an objective can use. An objective's skills are
 *  fixed when it is created: later edits to a skill, or to which skills its
 *  variation assigns, do not change them.
 */
export interface ObjectiveSkill {
    /**
     * The objective skill's ID. The name is the skill's key.
     */
    metadata: BareMetadata;
    /**
     * The skill as it was when the objective was created.
     */
    snapshot: ObjectiveSkillSnapshot;
    info: ObjectiveSkillInfo;
}
/**
 * ObjectiveSkillDetail is an ObjectiveSkill with the body the objective uses.
 */
export interface ObjectiveSkillDetail {
    metadata: BareMetadata;
    snapshot: ObjectiveSkillSnapshot;
    info: ObjectiveSkillInfo;
    /**
     * The skill's body as the objective uses it, which may differ from the
     *  skill's body today.
     */
    content: string;
}
/**
 * ObjectiveSkillInfo is the state of a skill in a running objective.
 */
export interface ObjectiveSkillInfo {
    /**
     * When the model loaded the skill's body into the objective's current
     *  context window. Unset when it has not.
     */
    loadedAt?: string;
    /**
     * The sub-agent objectives this skill started, oldest first. Empty for a
     *  skill that runs inline.
     */
    subObjectiveIds?: Array<string>;
}
/**
 * ObjectiveSkillSnapshot is what an objective recorded about a skill when it
 *  was created.
 */
export type ObjectiveSkillSnapshot = ObjectiveSkillSnapshot_AgentSkill | ObjectiveSkillSnapshot_ToolSetSkill;
/**
 * The state before this write. OBJECTIVE_STATE_UNSPECIFIED when the
 *  objective was just created.
 */
export type ObjectiveStateChangedFromState = 'OBJECTIVE_STATE_UNSPECIFIED' | 'OBJECTIVE_STATE_PENDING' | 'OBJECTIVE_STATE_RUNNING' | 'OBJECTIVE_STATE_WAITING' | 'OBJECTIVE_STATE_FAILED' | 'OBJECTIVE_STATE_CANCELLED' | 'OBJECTIVE_STATE_FINALIZED' | 'OBJECTIVE_STATE_TIMED_OUT' | 'OBJECTIVE_STATE_INTERRUPTING' | 'OBJECTIVE_STATE_IDLE';
/**
 * The state after this write.
 */
export type ObjectiveStateChangedToState = 'OBJECTIVE_STATE_UNSPECIFIED' | 'OBJECTIVE_STATE_PENDING' | 'OBJECTIVE_STATE_RUNNING' | 'OBJECTIVE_STATE_WAITING' | 'OBJECTIVE_STATE_FAILED' | 'OBJECTIVE_STATE_CANCELLED' | 'OBJECTIVE_STATE_FINALIZED' | 'OBJECTIVE_STATE_TIMED_OUT' | 'OBJECTIVE_STATE_INTERRUPTING' | 'OBJECTIVE_STATE_IDLE';
/**
 * ObjectiveStateChanged is written every time the objective's lifecycle state
 *  is set, including the initial move into OBJECTIVE_STATE_PENDING at creation. Terminal
 *  transitions also write their dedicated event (cancelled, timedOut,
 *  finalized, error) immediately before this one, so consumers that only care
 *  about the outcome can keep listening for those.
 */
export interface ObjectiveStateChanged {
    /**
     * The state before this write. OBJECTIVE_STATE_UNSPECIFIED when the
     *  objective was just created.
     */
    fromState: ObjectiveStateChangedFromState;
    /**
     * The state after this write.
     */
    toState: ObjectiveStateChangedToState;
    /**
     * The status message recorded with the transition, if any (e.g.
     *  "Continued", or the error summary on a failure).
     */
    message?: string;
}
/**
 * ObjectiveTimedOut is the terminal event written when an objective is
 *  finalized by the inactivity sweep because it saw no activity (no user
 *  messages, no LLM calls) within its variation's inactivity timeout — or the
 *  system-wide 24 hour maximum when no timeout is configured. The objective
 *  produces no output. After this event, the objective is super-terminal: no
 *  further iterations, compaction, or continuation are permitted.
 */
export interface ObjectiveTimedOut {
    /**
     * Human-readable note recorded at timeout time (e.g. "Timed out after 2h
     *  of inactivity").
     */
    message: string;
}
/**
 * ObjectiveTool represents a tool that was assigned to an objective.
 */
export interface ObjectiveTool {
    metadata: BareMetadata;
    /**
     * Snapshot of the tool at the time it was assigned to the objective. Because tools can change over time, snapshots
     *  are used to ensure tools don't change unexpectedly during an objective's lifecycle.
     */
    snapshot: Tool;
}
/**
 * Current status of the tool call
 */
export type ObjectiveToolCallStatus = 'TOOL_CALL_STATUS_UNSPECIFIED' | 'TOOL_CALL_STATUS_AUTO_APPROVED' | 'TOOL_CALL_STATUS_WAITING_FOR_APPROVAL' | 'TOOL_CALL_STATUS_APPROVED' | 'TOOL_CALL_STATUS_DENIED';
export type ObjectiveToolCallExecutionStatus = 'TOOL_CALL_EXECUTION_STATUS_UNSPECIFIED' | 'TOOL_CALL_EXECUTION_STATUS_PENDING' | 'TOOL_CALL_EXECUTION_STATUS_RUNNING' | 'TOOL_CALL_EXECUTION_STATUS_COMPLETED' | 'TOOL_CALL_EXECUTION_STATUS_ERRORED' | 'TOOL_CALL_EXECUTION_STATUS_WAITING_FOR_CONTENT' | 'TOOL_CALL_EXECUTION_STATUS_INTERRUPTED' | 'TOOL_CALL_EXECUTION_STATUS_WAITING_FOR_INPUT' | 'TOOL_CALL_EXECUTION_STATUS_WAITING_FOR_TASK';
/**
 * ObjectiveToolCall is a record of a tool call made during an objective's execution.
 *  Tool calls are mutable — their status changes as they are approved, denied, or executed.
 */
export interface ObjectiveToolCall {
    metadata: OperationMetadata;
    data: ObjectiveToolCallData;
    /**
     * Current status of the tool call
     */
    status: ObjectiveToolCallStatus;
    info?: ObjectiveToolCallInfo;
    executionStatus: ObjectiveToolCallExecutionStatus;
}
export interface ObjectiveToolCallData {
    /**
     * The tool that was called
     */
    callable: CallableTool;
    /**
     * The arguments passed to the tool
     */
    arguments: Record<string, unknown>;
    /**
     * A memo supplied by the reviewer when denying the tool call
     */
    memo?: string;
    /**
     * The profile that changed the status of this tool call. Set when the status is changed to APPROVED or DENIED by a user.
     */
    statusChangedBy?: Profile;
    /**
     * List of resolved secrets used by the tool call
     */
    resolvedSecrets: Array<ResolvedSecret>;
    /**
     * Snapshot of a completed auto-mode evaluation; absent for unevaluated calls.
     */
    decisionScores?: ToolCallDecisionScores;
}
export interface ObjectiveToolCallInfo {
    objective: OperationMetadata;
    createdBy?: Profile;
    tool?: BareMetadata;
    toolSet?: BareMetadata;
    /**
     * The long-running task this tool call waits on. Set only when the tool's
     *  server answered the call with a task.
     */
    task?: ObjectiveToolCallTask;
}
/**
 * ObjectiveToolCallResult is the content a tool returned after execution.
 *  Tools can return multiple content blocks, and blocks can be multi-modal
 *  (text, image, audio). Media blocks are stored by Cadenya and served as
 *  short-lived signed URLs rather than inline bytes.
 */
export interface ObjectiveToolCallResult {
    /**
     * The result content as recorded — which is what the model was shown.
     *  When a tool set rule or the tool's own actions transformed the result
     *  (ToolActions.result_actions), this is the transformed content; the adapter's raw
     *  response is kept in the tool call's debug log, not here.
     */
    content: Array<ObjectiveToolCallResult_ContentBlock>;
}
export interface ObjectiveToolCallResult_AudioBlock {
    /**
     * Short-lived signed URL to download the stored audio.
     */
    url: string;
    /**
     * IANA media type of the stored audio, e.g. audio/wav.
     */
    mimeType: string;
    /**
     * Size of the stored audio in bytes.
     */
    sizeBytes: string;
    /**
     * When the signed URL expires.
     */
    expiresAt: string;
}
/**
 * ContentBlock is a single block of tool result content. Exactly one of
 *  the variants is set.
 */
export type ObjectiveToolCallResult_ContentBlock = ObjectiveToolCallResult_ContentBlock_Text | ObjectiveToolCallResult_ContentBlock_Image | ObjectiveToolCallResult_ContentBlock_Audio;
export interface ObjectiveToolCallResult_ImageBlock {
    /**
     * Short-lived signed URL to download the stored image.
     */
    url: string;
    /**
     * IANA media type of the stored image, e.g. image/png.
     */
    mimeType: string;
    /**
     * Size of the stored image in bytes.
     */
    sizeBytes: string;
    /**
     * When the signed URL expires.
     */
    expiresAt: string;
}
export interface ObjectiveToolCallResult_TextBlock {
    text: string;
    /**
     * Size of the stored text in bytes. Filled by the server at record time;
     *  zero on results recorded before this field existed.
     */
    sizeBytes?: string;
}
export type ObjectiveToolCallTaskState = 'OBJECTIVE_TOOL_CALL_TASK_STATE_UNSPECIFIED' | 'OBJECTIVE_TOOL_CALL_TASK_STATE_WORKING' | 'OBJECTIVE_TOOL_CALL_TASK_STATE_INPUT_REQUIRED' | 'OBJECTIVE_TOOL_CALL_TASK_STATE_COMPLETED' | 'OBJECTIVE_TOOL_CALL_TASK_STATE_FAILED' | 'OBJECTIVE_TOOL_CALL_TASK_STATE_CANCELLED' | 'OBJECTIVE_TOOL_CALL_TASK_STATE_LOST' | 'OBJECTIVE_TOOL_CALL_TASK_STATE_TIMED_OUT';
/**
 * ObjectiveToolCallTask describes the long-running task a tool's server
 *  started in place of an immediate result. The tool call waits for the task
 *  and takes the task's result as its own.
 */
export interface ObjectiveToolCallTask {
    state: ObjectiveToolCallTaskState;
    /**
     * The server's latest description of the task's progress.
     */
    statusMessage?: string;
    /**
     * When the server started the task.
     */
    startedAt: string;
    /**
     * When the task's state was last read from the server.
     */
    lastPolledAt?: string;
    /**
     * When the task reached a final state.
     */
    finishedAt?: string;
    /**
     * When the tool call stops waiting if the task has not finished.
     */
    expiresAt: string;
}
/**
 * Current status of the tool call
 */
export type ObjectiveToolCallWithResultStatus = 'TOOL_CALL_STATUS_UNSPECIFIED' | 'TOOL_CALL_STATUS_AUTO_APPROVED' | 'TOOL_CALL_STATUS_WAITING_FOR_APPROVAL' | 'TOOL_CALL_STATUS_APPROVED' | 'TOOL_CALL_STATUS_DENIED';
export type ObjectiveToolCallWithResultExecutionStatus = 'TOOL_CALL_EXECUTION_STATUS_UNSPECIFIED' | 'TOOL_CALL_EXECUTION_STATUS_PENDING' | 'TOOL_CALL_EXECUTION_STATUS_RUNNING' | 'TOOL_CALL_EXECUTION_STATUS_COMPLETED' | 'TOOL_CALL_EXECUTION_STATUS_ERRORED' | 'TOOL_CALL_EXECUTION_STATUS_WAITING_FOR_CONTENT' | 'TOOL_CALL_EXECUTION_STATUS_INTERRUPTED' | 'TOOL_CALL_EXECUTION_STATUS_WAITING_FOR_INPUT' | 'TOOL_CALL_EXECUTION_STATUS_WAITING_FOR_TASK';
/**
 * ObjectiveToolCallWithResult is an ObjectiveToolCall plus the content the
 *  tool returned. Returned by GetObjectiveToolCall.
 */
export interface ObjectiveToolCallWithResult {
    metadata: OperationMetadata;
    data: ObjectiveToolCallData;
    /**
     * Current status of the tool call
     */
    status: ObjectiveToolCallWithResultStatus;
    info: ObjectiveToolCallInfo;
    executionStatus: ObjectiveToolCallWithResultExecutionStatus;
    /**
     * The content returned by the tool. Only set once execution_status is
     *  TOOL_CALL_EXECUTION_STATUS_COMPLETED.
     */
    result?: ObjectiveToolCallResult;
    /**
     * List of resolved secrets used by the tool call
     */
    resolvedSecrets: Array<ResolvedSecret>;
}
/**
 * How far this secret travels down the objective's sub-agent tree, as
 *  set at creation. On a sub-agent's objective it is what remains for
 *  that objective's own sub-agents.
 */
export type ObjectiveSecretSubAgentInheritance = 'SUB_AGENT_INHERITANCE_NONE' | 'SUB_AGENT_INHERITANCE_DIRECT' | 'SUB_AGENT_INHERITANCE_ALL';
export interface Objective_Secret {
    name: string;
    /**
     * How far this secret travels down the objective's sub-agent tree, as
     *  set at creation. On a sub-agent's objective it is what remains for
     *  that objective's own sub-agents.
     */
    subAgentInheritance?: ObjectiveSecretSubAgentInheritance;
    /**
     * Set when the secret is fetched from a URL. Its value is never returned.
     */
    remote?: RemoteSecretSource;
}
/**
 * Omit tool request
 */
export interface OmitToolRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Tool set ID. Accepts the canonical ts_… form or the
     *  external_id:<value> form.
     */
    toolSetId?: string;
    /**
     * Tool ID. Accepts the canonical tool_… form or the
     *  external_id:<value> form.
     */
    id?: string;
}
/**
 * Omit tool set skill request.
 */
export interface OmitToolSetSkillRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Tool set ID. Accepts the canonical `toolset_…` form or the `external_id:<value>` form.
     */
    toolSetId?: string;
    /**
     * Tool set skill ID.
     */
    id?: string;
}
/**
 * OpenAICompatibleConfig configures a generic endpoint that speaks the OpenAI
 *  Chat Completions API. The base URL is required and its model catalog is
 *  discovered live via GET {base_url}/models.
 */
export interface OpenAICompatibleConfig {
    baseUrl: string;
}
/**
 * OpenAIConfig holds OpenAI-specific settings.
 */
export interface OpenAIConfig {
    /**
     * Sent as the OpenAI-Organization header when set.
     */
    organizationId?: string;
    /**
     * Sent as the OpenAI-Project header when set.
     */
    projectId?: string;
}
/**
 * OpenRouterConfig holds OpenRouter-specific settings.
 */
export interface OpenRouterConfig {
    /**
     * Data-residency region (e.g. "us", "eu"). Empty uses the provider default.
     */
    region?: string;
}
/**
 * Metadata for ephemeral operations and activities (e.g., objectives, executions, runs)
 */
export interface OperationMetadata {
    /**
     * Unique identifier for the operation (prefixed ULID, e.g., "obj_01HXK...")
     */
    id: string;
    /**
     * Account this operation belongs to for multi-tenant isolation (prefixed ULID)
     */
    accountId: string;
    /**
     * Workspace this operation belongs to for organizational grouping (prefixed ULID)
     */
    workspaceId: string;
    /**
     * Key-value pairs for categorization and filtering. Values are 0-63
     *  alphanumeric characters with "-", "_", or "." allowed between; keys
     *  follow the same shape and additionally accept an optional DNS-subdomain
     *  prefix (e.g. "cadenya.com/") of at most 253 characters.
     *  Examples: {"priority": "high", "source": "api", "workflow": "onboarding"}
     */
    labels: Record<string, string>;
    /**
     * Timestamp when this operation was created
     *  ULID includes timestamp information, but this explicit field enables easier querying
     */
    createdAt: string;
    /**
     * External ID for the operation (e.g., a workflow ID from an external system)
     */
    externalId: string;
    /**
     * ID of the actor (user or service account) that created this operation
     */
    profileId: string;
}
/**
 * Page carries cursor-based pagination state. There is no total: the cursor
 *  walks the result set without ever counting it, and a count would cost a second
 *  query on every list.
 */
export interface Page {
    nextCursor: string;
}
/**
 * Pause agent schedule request.
 */
export interface PauseAgentScheduleRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Agent ID. Accepts the canonical `agent_…` form or the `external_id:<value>` form.
     */
    agentId?: string;
    /**
     * Schedule ID. Accepts the canonical `as_…` form or the `external_id:<value>` form.
     */
    id?: string;
}
/**
 * A profile identifies a user or non-human principal (such as an API key)
 *  at the account level. Profiles are account-scoped and can be granted access
 *  to multiple workspaces.
 */
export interface Profile {
    metadata: AccountResourceMetadata;
    spec: ProfileSpec;
}
/**
 * Whether this profile represents a human user, an API key, or a system
 *  principal.
 */
export type ProfileSpecType = 'PROFILE_TYPE_UNSPECIFIED' | 'PROFILE_TYPE_USER' | 'PROFILE_TYPE_API_KEY' | 'PROFILE_TYPE_SYSTEM' | 'PROFILE_TYPE_JUDGE';
/**
 * Configuration for a profile.
 */
export interface ProfileSpec {
    /**
     * Email address of the profile. Required and unique within an account for
     *  user profiles.
     */
    email: string;
    /**
     * Display name (e.g., "Bobby Tables").
     */
    name: string;
    /**
     * Whether this profile represents a human user, an API key, or a system
     *  principal.
     */
    type: ProfileSpecType;
}
/**
 * Publish agent request
 */
export interface PublishAgentRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Agent ID. Accepts the canonical `agent_…` form or the `external_id:<value>` form.
     */
    id?: string;
}
/**
 * QueuedCompaction is a compaction waiting to run.
 */
export interface QueuedCompaction {
    /**
     * Optional compaction config override. When not set, uses the variation's compaction_config.
     */
    compactionConfig?: AgentVariationSpec_CompactionConfig;
}
/**
 * QueuedUserMessage is a user message waiting to join the conversation.
 */
export interface QueuedUserMessage {
    content: string;
}
/**
 * Reasoning carries the human-readable reasoning text a model produced while
 *  working on an iteration — extended thinking (Anthropic, Gemini) or reasoning
 *  summaries (OpenAI). It is emitted alongside the assistant message from the
 *  same model response and is purely informational: the text shown here is
 *  never sent back to the model.
 */
export interface Reasoning {
    /**
     * The reasoning text. May be a verbatim chain of thought or a
     *  provider-generated summary depending on the model.
     */
    content: string;
    /**
     * Identifies the LLM completion that produced this reasoning. Streamed
     *  ReasoningDelta fragments carry the same value. Empty on reasoning
     *  recorded before completions were identified.
     */
    completionId?: string;
}
/**
 * ReasoningDelta is a fragment of reasoning text as the model generates it.
 *  It follows the same transient delivery rules as AssistantMessageDelta; the
 *  durable Reasoning event with the same completion_id is authoritative.
 */
export interface ReasoningDelta {
    /**
     * Identifies the LLM completion this fragment belongs to.
     */
    completionId: string;
    /**
     * The reasoning text generated since the previous fragment for this
     *  completion.
     */
    text: string;
    /**
     * The objective's latest committed event sequence when the completion
     *  started. The fragment is delivered after the event with this sequence.
     */
    afterSequence: number;
    /**
     * Where this fragment starts within the completion's reasoning text, in
     *  UTF-8 bytes. The first fragment of a completion has offset 0.
     */
    offset: number;
}
export interface RejectRevisionRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * ID of the proposed revision to reject.
     */
    id?: string;
}
/**
 * RemoteSecretSource backs a secret with an endpoint you host instead of a
 *  stored value. When a template references the secret, Cadenya sends a signed
 *  RemoteSecretRequest to `url` and uses the value in your
 *  RemoteSecretResponse.
 */
export interface RemoteSecretSource {
    /**
     * The HTTPS endpoint Cadenya sends the request to. Its host must be one of
     *  the account's trusted endpoints. The URL may not contain credentials, a
     *  fragment or template syntax. It is returned on reads and kept in
     *  revisions: put nothing secret in it.
     */
    url: string;
}
export interface RemoveAPIKeyWorkspaceRequest {
    /**
     * The API key to remove the workspace from. Accepts the canonical `apikey_…` form or the `external_id:<value>` form.
     */
    id?: string;
    /**
     * The workspace to remove. Accepts the canonical ID or the
     *  `external_id:<value>` form.
     */
    workspaceId: string;
}
/**
 * Detach a target by its foreign key. Removing an unassigned target returns
 *  NotFound. The parent variation must exist and be accessible.
 */
export type RemoveAgentVariationAssignmentRequest = RemoveAgentVariationAssignmentRequest_ToolId | RemoveAgentVariationAssignmentRequest_ToolSetId | RemoveAgentVariationAssignmentRequest_SubAgentId | RemoveAgentVariationAssignmentRequest_AgentPoolId;
/**
 * Remove by skill ID. An unassigned skill returns NotFound.
 *  The parent variation must still exist and be accessible.
 */
export interface RemoveAgentVariationSkillRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Agent ID. Accepts the canonical `agent_…` form or the `external_id:<value>` form.
     */
    agentId?: string;
    /**
     * Variation ID. Accepts the canonical `agentvar_…` form or the `external_id:<value>` form.
     */
    variationId?: string;
    /**
     * Skill to remove. Accepts the canonical `agentskill_…` form or the `external_id:<value>` form.
     */
    skillId: string;
}
export interface RemoveObjectiveQueuedActionRequest {
    workspaceId?: string;
    /**
     * The ID of the objective. Supports "external_id:" prefix for external IDs.
     */
    objectiveId?: string;
    /**
     * The ID of the queued action to remove.
     */
    queuedActionId?: string;
}
export type ResolvedSecretSource = 'RESOLVED_SECRET_SOURCE_UNSPECIFIED' | 'RESOLVED_SECRET_SOURCE_WORKSPACE' | 'RESOLVED_SECRET_SOURCE_TOOLSET' | 'RESOLVED_SECRET_SOURCE_OBJECTIVE';
/**
 * ResolvedSecret is a resolved secret value from the workspace, toolset, or objective. When a tool is called, it will rely
 *  on secrets in the order of:
 *  - Objective
 *  - Toolset
 *  - Workspace
 */
export interface ResolvedSecret {
    key: string;
    source: ResolvedSecretSource;
    /**
     * True when the value was fetched from the secret's URL rather than read
     *  from storage.
     */
    remote?: boolean;
}
/**
 * Standard metadata for persistent, named resources (e.g., agents, tools, prompts)
 */
export interface ResourceMetadata {
    /**
     * Unique identifier for the resource (prefixed ULID, e.g., "agent_01HXK...")
     */
    id: string;
    /**
     * Account this resource belongs to for multi-tenant isolation (prefixed ULID)
     */
    accountId: string;
    /**
     * Workspace this resource belongs to for organizational grouping (prefixed ULID)
     */
    workspaceId: string;
    /**
     * Human-readable name for the resource (e.g., "Customer Support Agent", "Email Tool")
     *  Required for resources that users interact with directly
     */
    name: string;
    /**
     * External ID for the resource (e.g., a workflow ID from an external system)
     */
    externalId: string;
    /**
     * Key-value pairs for categorization and filtering. Values are 0-63
     *  alphanumeric characters with "-", "_", or "." allowed between; keys
     *  follow the same shape and additionally accept an optional DNS-subdomain
     *  prefix (e.g. "cadenya.com/") of at most 253 characters.
     *  Examples: {"environment": "production", "team": "platform", "version": "v2"}
     */
    labels: Record<string, string>;
    /**
     * ID of the actor (user or service account) that created this resource
     */
    profileId: string;
    /**
     * Timestamp when this resource was created
     */
    createdAt: string;
    /**
     * Timestamp when this resource was last updated
     */
    updatedAt?: string;
    /**
     * Number of this version of the resource. Starts at 1 and increases by one
     *  each time the resource's metadata, spec or state changes. Unset on
     *  resource types that do not keep a revision history.
     */
    revision?: string;
}
/**
 * The responder's choice.
 */
export type RespondToObjectiveElicitationRequestAction = 'ELICITATION_ACTION_UNSPECIFIED' | 'ELICITATION_ACTION_ACCEPT' | 'ELICITATION_ACTION_DECLINE' | 'ELICITATION_ACTION_CANCEL';
export interface RespondToObjectiveElicitationRequest {
    workspaceId?: string;
    /**
     * The ID of the objective. Supports "external_id:" prefix for external IDs.
     */
    objectiveId?: string;
    /**
     * The ID of the elicitation to respond to
     */
    elicitationId?: string;
    /**
     * The responder's choice.
     */
    action: RespondToObjectiveElicitationRequestAction;
    /**
     * The input to submit. Required when action is ELICITATION_ACTION_ACCEPT
     *  and must match the elicitation's requested schema. Must be unset for any
     *  other action.
     */
    content?: Record<string, unknown>;
}
export interface RestoreRevisionRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * ID of the revision to restore.
     */
    id?: string;
    /**
     * Check whether the restore would succeed without changing anything. The
     *  response describes the revision that would be recorded; it is not stored.
     */
    validateOnly?: boolean;
}
/**
 * Restore tool request
 */
export interface RestoreToolRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Tool set ID. Accepts the canonical ts_… form or the
     *  external_id:<value> form.
     */
    toolSetId?: string;
    /**
     * Tool ID. Accepts the canonical tool_… form or the
     *  external_id:<value> form.
     */
    id?: string;
}
/**
 * Restore tool set skill request.
 */
export interface RestoreToolSetSkillRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Tool set ID. Accepts the canonical `toolset_…` form or the `external_id:<value>` form.
     */
    toolSetId?: string;
    /**
     * Tool set skill ID.
     */
    id?: string;
}
/**
 * Resume agent schedule request.
 */
export interface ResumeAgentScheduleRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Agent ID. Accepts the canonical `agent_…` form or the `external_id:<value>` form.
     */
    agentId?: string;
    /**
     * Schedule ID. Accepts the canonical `as_…` form or the `external_id:<value>` form.
     */
    id?: string;
}
export interface RevealAPIKeyRequest {
    /**
     * The API key whose token to reveal. Accepts the canonical `apikey_…` form or the `external_id:<value>` form.
     */
    id?: string;
}
export type RevisionState = 'STATE_UNSPECIFIED' | 'STATE_APPLIED' | 'STATE_PROPOSED' | 'STATE_APPROVED' | 'STATE_REJECTED';
/**
 * One entry in a resource's history, without the resource itself.
 */
export interface Revision {
    metadata: OperationMetadata;
    info: RevisionInfo;
    state: RevisionState;
}
export type RevisionDetailState = 'STATE_UNSPECIFIED' | 'STATE_APPLIED' | 'STATE_PROPOSED' | 'STATE_APPROVED' | 'STATE_REJECTED';
/**
 * One entry in a resource's history, with the resource as it stood.
 */
export interface RevisionDetail {
    metadata: OperationMetadata;
    info: RevisionInfo;
    state: RevisionDetailState;
    snapshot: RevisionSnapshot;
    /**
     * The resource as it stood before this revision, when the request asked
     *  for it with include_base: the revision numbered one lower, or for a
     *  proposal the revision it was drafted against. Unset on a first revision
     *  and when that earlier revision no longer exists, so everything the
     *  snapshot holds reads as added.
     */
    baseSnapshot?: RevisionSnapshot;
}
export type RevisionInfoAction = 'REVISION_ACTION_UNSPECIFIED' | 'REVISION_ACTION_CREATE' | 'REVISION_ACTION_UPDATE' | 'REVISION_ACTION_DELETE' | 'REVISION_ACTION_STATE_CHANGE' | 'REVISION_ACTION_RESTORE' | 'REVISION_ACTION_APPROVE' | 'REVISION_ACTION_BASELINE';
/**
 * How much of this revision a restore writes back. The lifecycle state is
 *  never restored.
 */
export type RevisionInfoRestoreScope = 'REVISION_RESTORE_SCOPE_UNSPECIFIED' | 'REVISION_RESTORE_SCOPE_NONE' | 'REVISION_RESTORE_SCOPE_METADATA' | 'REVISION_RESTORE_SCOPE_FULL';
/**
 * What a revision changed, on which resource, and who made it.
 */
export interface RevisionInfo {
    /**
     * The kind of resource, such as "agent" or "agent_variation".
     */
    resourceType: string;
    /**
     * ID of the resource this revision belongs to.
     */
    resourceId: string;
    /**
     * ID of the resource's parent, for a nested resource: the agent of an
     *  agent variation.
     */
    parentId?: string;
    /**
     * The resource's revision number. Set on applied revisions.
     */
    revision?: string;
    action: RevisionInfoAction;
    /**
     * Who made the change.
     */
    profile?: Profile;
    /**
     * The API key the change was made with, when it was made with one.
     */
    apiKeyId?: string;
    /**
     * The objective whose agent made the change, when one did.
     */
    objectiveId?: string;
    /**
     * The fields that differ from the revision before, as JSON paths such as
     *  "spec.systemPromptTemplate". Empty for a create or a delete.
     */
    changedPaths: Array<string>;
    /**
     * The revision a restore restored, or the proposal an approval applied.
     */
    sourceRevisionId?: string;
    /**
     * Size of the stored snapshot in bytes.
     */
    sizeBytes: string;
    /**
     * The resource's revision number when a proposal was drafted. Set on
     *  proposals, and kept once they are approved or rejected.
     */
    baseRevision?: string;
    /**
     * The author's note on a proposal: what it changes and why.
     */
    description?: string;
    /**
     * Who approved or rejected a proposal.
     */
    decidedBy?: Profile;
    /**
     * When a proposal was approved or rejected.
     */
    decidedAt?: string;
    /**
     * True for an open proposal whose resource has changed since it was
     *  drafted, or has been deleted. A stale proposal cannot be approved.
     */
    stale?: boolean;
    /**
     * How much of this revision a restore writes back. The lifecycle state is
     *  never restored.
     */
    restoreScope: RevisionInfoRestoreScope;
    /**
     * The top-level resource this one lives under, such as the agent of a
     *  variation or of a memory entry. A top-level resource owns itself.
     */
    ownerId?: string;
    /**
     * The resource's name when the revision was made.
     */
    resourceName?: string;
}
/**
 * The resource as it stood at a revision. Exactly one member is set, and
 *  `type` names it.
 */
export type RevisionSnapshot = RevisionSnapshot_Agent | RevisionSnapshot_AgentVariation | RevisionSnapshot_AgentSkill | RevisionSnapshot_MemoryLayer | RevisionSnapshot_MemoryEntry | RevisionSnapshot_ToolSet | RevisionSnapshot_Tool | RevisionSnapshot_ToolSetSkill | RevisionSnapshot_ToolSetSecret | RevisionSnapshot_WorkspaceSecret | RevisionSnapshot_AiProviderKey | RevisionSnapshot_Widget | RevisionSnapshot_AgentPool | RevisionSnapshot_AgentSchedule | RevisionSnapshot_Model | RevisionSnapshot_TelemetryDestination | RevisionSnapshot_AgentJudge;
/**
 * Revoke widget session request.
 */
export interface RevokeWidgetSessionRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Session ID. Accepts the canonical `wsess_…` form or the `external_id:<value>` form.
     */
    id?: string;
}
export interface RotateAPIKeyRequest {
    /**
     * The API key to rotate. A new token is issued and any existing token is invalidated. Accepts the canonical `apikey_…` form or the `external_id:<value>` form.
     */
    id?: string;
}
/**
 * Response containing the newly generated challenge token.
 */
export interface RotateChallengeTokenResponse {
    challengeToken: string;
}
/**
 * Response containing the newly generated webhook signing secret.
 */
export interface RotateWebhookEventsHmacSecretResponse {
    webhookEventsHmacSecret: string;
}
export interface RunAgentJudgeRequest {
    workspaceId?: string;
    agentId?: string;
    id?: string;
    objectiveId: string;
    /**
     * Reuse for retries of one manual judgement.
     */
    requestId: string;
}
export interface RunAgentJudgeResponse {
    workflowId: string;
}
/**
 * Calendar is a wall-clock rule. Empty field-list semantics:
 *    - second/minute/hour: empty means [{start: 0}] (top of the unit)
 *    - day_of_month/month/day_of_week: empty means "any value"
 *  Fire times = cartesian product across all fields.
 */
export interface Schedule_Calendar {
    second?: Array<Schedule_Range>;
    minute?: Array<Schedule_Range>;
    hour?: Array<Schedule_Range>;
    dayOfMonth?: Array<Schedule_Range>;
    month?: Array<Schedule_Range>;
    dayOfWeek?: Array<Schedule_Range>;
    comment?: string;
}
/**
 * Interval is a duration-based rule. Fires every `every` from a stable
 *  anchor (workspace epoch), optionally phase-shifted by `offset`.
 */
export interface Schedule_Interval {
    every?: string;
    /**
     * Phase shift within `every`. Must be < `every` (enforced at runtime).
     */
    offset?: string;
}
/**
 * Inclusive numeric range with optional step.
 *    {start: 9}                    → 9
 *    {start: 9, end: 17}           → 9..17
 *    {start: 0, end: 59, step: 15} → 0,15,30,45
 *  `end` defaults to `start`; `step` defaults to 1.
 */
export interface Schedule_Range {
    start?: number;
    end?: number;
    step?: number;
}
export interface SearchToolsOrToolSetsResponse {
    tools: Array<Tool>;
    toolSets: Array<ToolSet>;
    agents: Array<Agent>;
}
/**
 * SetToolCallContentRequest lets an external API consumer supply the result
 *  of a bare tool call (one whose tool set has no execution adapter). Used
 *  for human-in-the-loop tools and reverse harnesses that execute tools
 *  locally and report results back.
 */
export interface SetToolCallContentRequest {
    workspaceId?: string;
    /**
     * The ID of the objective. Supports "external_id:" prefix for external IDs.
     */
    objectiveId?: string;
    /**
     * The ID of the tool call to set content for
     */
    toolCallId?: string;
    /**
     * The content to set on the tool call. Mirrors
     *  ObjectiveToolCallResult.ContentBlock but writable: media blocks carry
     *  raw data on input where the result-side carries a signed url on output.
     */
    content: Array<SetToolCallContentRequest_ContentBlock>;
}
export interface SetToolCallContentRequest_AudioBlock {
    /**
     * Base64-encoded audio bytes.
     */
    data: string;
    /**
     * IANA media type of the audio, e.g. audio/wav.
     */
    mimeType: string;
}
/**
 * ContentBlock is a single block of tool call content supplied on input.
 *  Exactly one of the variants is set.
 */
export type SetToolCallContentRequest_ContentBlock = SetToolCallContentRequest_ContentBlock_Text | SetToolCallContentRequest_ContentBlock_Image | SetToolCallContentRequest_ContentBlock_Audio;
export interface SetToolCallContentRequest_ImageBlock {
    /**
     * Base64-encoded image bytes.
     */
    data: string;
    /**
     * IANA media type of the image, e.g. image/png.
     */
    mimeType: string;
}
export interface SetToolCallContentRequest_TextBlock {
    text: string;
}
/**
 * SkillFrontmatter holds the optional fields of the Agent Skills format, so
 *  a skill written elsewhere keeps them.
 */
export interface SkillFrontmatter {
    /**
     * The license the skill is offered under.
     */
    license?: string;
    /**
     * What the skill needs from its environment.
     */
    compatibility?: string;
    /**
     * Free-form key-value pairs.
     */
    metadata?: Record<string, string>;
}
/**
 * How the skill ran.
 */
export type SkillInvokedExecution = 'SKILL_EXECUTION_UNSPECIFIED' | 'SKILL_EXECUTION_INLINE' | 'SKILL_EXECUTION_SUB_AGENT';
/**
 * SkillInvoked reports that the model called the skill tool for one of the
 *  objective's skills. The skill's body is not in the event: it reaches the
 *  model as the result of the same tool call.
 */
export interface SkillInvoked {
    /**
     * The objective's skill. Its name is the key the model called it by.
     */
    objectiveSkill: BareMetadata;
    /**
     * How the skill ran.
     */
    execution: SkillInvokedExecution;
    /**
     * The tool call that invoked the skill.
     */
    toolCallId: string;
    /**
     * The sub-agent objective the skill runs in. Set when execution is
     *  SUB_AGENT.
     */
    subObjectiveId?: string;
}
/**
 * SkillResource is one file of a skill on its server.
 */
export interface SkillResource {
    /**
     * The file's resource URI.
     */
    uri: string;
    /**
     * SHA-256 digest of the file, in the form "sha256:<hex>".
     */
    digest: string;
    /**
     * Size of the file in bytes. Absent when the server gave none.
     */
    sizeBytes?: string;
}
/**
 * A rule on the tool's tool set.
 */
export interface Source_Rule {
    id: string;
    name: string;
}
/**
 * The tool's own `spec.actions`.
 */
export interface Source_Tool {
}
export type StatusDetails = WidgetSessionErrorInfo | GoogleProtobufAny;
/**
 * The `Status` type defines a logical error model that is suitable for different programming environments, including REST APIs and RPC APIs. It is used by [gRPC](https://github.com/grpc). Each `Status` message contains three pieces of data: error code, error message, and error details. You can find out more about this error model and how to work with it in the [API Design Guide](https://cloud.google.com/apis/design/errors).
 */
export interface Status {
    /**
     * The status code, which should be an enum value of [google.rpc.Code][google.rpc.Code].
     */
    code?: number;
    /**
     * A developer-facing error message, which should be in English. Any user-facing error message should be localized and sent in the [google.rpc.Status.details][google.rpc.Status.details] field, or localized by the client.
     */
    message?: string;
    /**
     * A list of messages that carry the error details.  There is a common set of message types for APIs to use.
     */
    details?: Array<StatusDetails>;
}
export interface SubAgentSpawned {
    agent: ResourceMetadata;
    objective: OperationMetadata;
    task: string;
    /**
     * The skill that started the sub-agent. Unset for a sub-agent the model
     *  called as an assigned agent. Its name is the skill's key.
     */
    objectiveSkill?: BareMetadata;
    /**
     * The ID of the tool call record that started the sub-agent. Matches
     *  tool_call_id on the call's ToolCalled and ToolResult events, and
     *  parent_tool_call_id on the sub-agent's objective.
     */
    toolCallId?: string;
}
export type SubAgentUpdatedStatus = 'STATUS_UNSPECIFIED' | 'STATUS_PENDING' | 'STATUS_RUNNING' | 'STATUS_COMPLETED' | 'STATUS_FAILED' | 'STATUS_CANCELLED' | 'STATUS_WAITING' | 'STATUS_TIMED_OUT';
export interface SubAgentUpdated {
    agent?: BareMetadata;
    objective?: BareMetadata;
    status: SubAgentUpdatedStatus;
    message?: string;
    /**
     * The sub-agent's reply when it completed or finished its turn. This is
     *  structured output as JSON when available, otherwise assistant text.
     */
    reply?: string;
    /**
     * Whether reply was truncated to 8,000 characters.
     */
    replyTruncated?: boolean;
}
/**
 * Subject is a person within a tenant as a readable record. Like Tenant it
 *  carries no spec — `metadata.external_id` is the customer's key for them,
 *  unique within the tenant rather than the workspace.
 */
export interface Subject {
    metadata: ResourceMetadata;
    info?: SubjectInfo;
}
/**
 * SubjectAssertion identifies a person within a tenant in the customer's own
 *  namespace — typically their user id. Asserting a subject upserts the
 *  subject record under the asserted tenant and associates the created
 *  resource with it. A subject assertion is only valid alongside a tenant
 *  assertion: subject identifiers are scoped to their tenant.
 */
export interface SubjectAssertion {
    /**
     * The subject identifier in the customer's namespace (e.g. their user id).
     *  Stored as the subject record's external_id; unique within the tenant.
     */
    id: string;
    /**
     * Optional human-readable name for the subject. Updates the subject
     *  record's name on every assertion that provides it.
     */
    name?: string;
}
/**
 * SubjectInfo provides read-only server-derived data about a subject.
 */
export interface SubjectInfo {
    /**
     * The tenant this subject belongs to.
     */
    tenant: TenantReference;
    /**
     * Number of objectives associated with this subject.
     */
    objectiveCount: number;
}
/**
 * SubjectReference is the read-only echo of a resource's subject association,
 *  carrying both Cadenya's canonical id and the customer's own key.
 */
export interface SubjectReference {
    /**
     * Cadenya's canonical subject id.
     */
    id: string;
    /**
     * The subject identifier in the customer's namespace, as asserted. Unique
     *  within the subject's tenant.
     */
    externalId: string;
    /**
     * Human-readable name of the subject, when one has been asserted.
     */
    name?: string;
}
/**
 * Swap model on variations request. Each ModelSwap reassigns every agent
 *  variation on current_model_id to next_model_id. The work runs asynchronously.
 */
export interface SwapModelOnVariationsRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * The swaps to perform.
     */
    modelSwaps?: Array<SwapModelOnVariationsRequest_ModelSwap>;
}
export interface SwapModelOnVariationsRequest_ModelSwap {
    /**
     * The model variations are currently on. Accepts an id or "external_id:" slug.
     */
    currentModelId?: string;
    /**
     * The model to move variations to. Accepts an id or "external_id:" slug.
     */
    nextModelId?: string;
    /**
     * Whether to disable the current model after the swap. Disabling a model
     *  requires the models:manage scope in addition to agents:manage; a request
     *  that sets this without it is denied before any swap starts.
     */
    disableCurrentAfterSwap?: boolean;
}
/**
 * Swap model on variations response. Empty: the work runs asynchronously, so no
 *  counts are returned (a large data set would make the call slow).
 */
export interface SwapModelOnVariationsResponse {
}
/**
 * Emitted when a tool set sync operation completes successfully.
 */
export interface SyncCompleted {
    /**
     * Number of tools synced.
     */
    toolsSynced: number;
    /**
     * Optional message with additional details.
     */
    message: string;
    /**
     * Number of skills the tool set's server offers after the sync. Zero for
     *  a tool set that does not offer skills.
     */
    skillsSynced?: number;
}
/**
 * Emitted when automatic syncing stops after 24 consecutive failures.
 */
export interface SyncDisabled {
    /**
     * The last sync error. Trigger a successful sync to resume automatic syncing.
     */
    message: string;
}
/**
 * Emitted when a tool set sync operation fails.
 */
export interface SyncFailed {
    /**
     * Indicates this is an error event.
     */
    error: boolean;
    /**
     * Error message describing what went wrong.
     */
    message: string;
    /**
     * Optional error type/code for programmatic handling.
     */
    errorType: string;
}
/**
 * Emitted when a tool set sync operation begins.
 */
export interface SyncStarted {
    /**
     * Human-readable message describing the start of the sync.
     */
    message: string;
}
/**
 * Queue a sync of an active, syncable tool set.
 */
export interface SyncToolSetRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Tool set ID. Accepts the canonical ts_… form or the
     *  external_id:<value> form.
     */
    id?: string;
}
/**
 * The destination's lifecycle state. Output only. Destinations are created
 *  STATE_ENABLED; use the :enable and :disable actions to change it. Deleting
 *  a destination archives it.
 */
export type TelemetryDestinationState = 'STATE_UNSPECIFIED' | 'STATE_ENABLED' | 'STATE_DISABLED' | 'STATE_ARCHIVED';
/**
 * A TelemetryDestination is an OpenTelemetry (OTLP/HTTP) traces endpoint that
 *  receives a workspace's objective traces. Each completed iteration of an
 *  objective is sent as one trace to every enabled destination in its
 *  workspace.
 */
export interface TelemetryDestination {
    metadata: ResourceMetadata;
    spec: TelemetryDestinationSpec;
    /**
     * Details the server derives. Output only.
     */
    info?: TelemetryDestinationInfo;
    /**
     * The destination's lifecycle state. Output only. Destinations are created
     *  STATE_ENABLED; use the :enable and :disable actions to change it. Deleting
     *  a destination archives it.
     */
    state: TelemetryDestinationState;
}
/**
 * TelemetryDestinationInfo holds the details the server derives.
 */
export interface TelemetryDestinationInfo {
    /**
     * The profile that created the destination.
     */
    createdBy?: Profile;
    /**
     * When a trace was last delivered. Unset until the first delivery.
     */
    lastSuccessAt?: string;
    /**
     * When a delivery last failed. Unset if none has.
     */
    lastFailureAt?: string;
    /**
     * Why the last failed delivery failed: the endpoint's host and its answer,
     *  such as `api.honeycomb.io answered 401`. It never holds a header value or
     *  a response body.
     */
    lastError?: string;
    /**
     * How many deliveries have failed in a row. Zero once one succeeds.
     */
    consecutiveFailures?: number;
    /**
     * How many spans the endpoint accepted the request for but reported it
     *  rejected, in total (an OTLP partial success).
     */
    rejectedSpans?: string;
}
/**
 * The attribute conventions spans are written in. Defaults to
 *  ATTRIBUTE_CONVENTION_GEN_AI.
 */
export type TelemetryDestinationSpecConvention = 'ATTRIBUTE_CONVENTION_UNSPECIFIED' | 'ATTRIBUTE_CONVENTION_GEN_AI' | 'ATTRIBUTE_CONVENTION_OPENINFERENCE';
/**
 * TelemetryDestinationSpec says where traces are sent and how.
 */
export interface TelemetryDestinationSpec {
    /**
     * The full OTLP/HTTP traces URL, including its path, such as
     *  `https://api.honeycomb.io/v1/traces`. Nothing is appended to it. It must
     *  use https, carry no credentials or fragment, and its host must be one of
     *  the account's trusted endpoints.
     */
    tracesEndpoint: string;
    /**
     * Headers sent with every export request, such as an API key. Values are
     *  templates: reference a workspace secret with `{{ secrets.NAME }}`, and
     *  build Basic credentials with the `base64_encode` filter, such as
     *  `Basic {{ secrets.PUBLIC_KEY | append: ":" | append: secrets.SECRET_KEY | base64_encode }}`.
     *  Reads return the templates, never the resolved values.
     */
    headers?: Record<string, string>;
    /**
     * OpenTelemetry resource attributes added to every export, such as
     *  `service.name` or a provider's project attribute. Values are sent as
     *  written; they are not templates.
     */
    resourceAttributes?: Record<string, string>;
    /**
     * The attribute conventions spans are written in. Defaults to
     *  ATTRIBUTE_CONVENTION_GEN_AI.
     */
    convention?: TelemetryDestinationSpecConvention;
    /**
     * The fraction of conversations sent, greater than 0 and at most 1.
     *  Unset sends every conversation. A conversation is an objective and its
     *  sub-agents: it is sent whole or not at all.
     */
    sampleRatio?: number;
    /**
     * Send request bodies uncompressed. By default they are gzipped, which
     *  every provider tested accepts except Arize.
     */
    disableCompression?: boolean;
    /**
     * Attributes added to every span this destination receives, for receivers
     *  that group or route by a span attribute of their own. Values are
     *  templates rendered for the span's objective: `{{ objective.id }}`,
     *  `{{ objective.external_id }}`, `{{ objective.root_id }}`,
     *  `{{ objective.parent_id }}` and `{{ objective.labels.NAME }}`. Braintrust,
     *  for example, groups an objective's traces into one conversation by
     *  `braintrust.metadata.conversation_id` set to `{{ objective.id }}`. They
     *  cannot read secrets: an attribute is data the receiver stores. An
     *  attribute that renders empty is left off.
     */
    spanAttributes?: Record<string, string>;
}
/**
 * Claim state. PENDING while the claimant's account is set up, then
 *  CLAIMED.
 */
export type TemporaryWorkspaceState = 'STATE_UNSPECIFIED' | 'STATE_UNCLAIMED' | 'STATE_PENDING' | 'STATE_CLAIMED' | 'STATE_EXPIRED';
/**
 * TemporaryWorkspace is the claim status of a workspace created without an
 *  account. A temporary workspace is permanently deleted at expires_at unless
 *  a person claims it first.
 */
export interface TemporaryWorkspace {
    /**
     * The temporary workspace.
     */
    workspaceId: string;
    /**
     * Claim state. PENDING while the claimant's account is set up, then
     *  CLAIMED.
     */
    state: TemporaryWorkspaceState;
    /**
     * When the workspace is deleted unless claimed. Unset once claimed.
     */
    expiresAt?: string;
    /**
     * When the claim was made. Set while PENDING and once CLAIMED.
     */
    claimedAt?: string;
    /**
     * How long clients waiting for a claim should wait between polls.
     */
    pollInterval: string;
}
/**
 * The current lifecycle state of the tenant. Output only.
 */
export type TenantState = 'STATE_UNSPECIFIED' | 'STATE_ACTIVE' | 'STATE_ERASING';
/**
 * Tenant is the customer's organization as a readable record rather than an
 *  echo. It carries no spec: a tenant is never configured, only asserted, so
 *  everything about it lives in the metadata envelope — `external_id` is the key
 *  the customer asserted it under, `name` is the most recent name they asserted,
 *  and `updated_at` is therefore when the tenant was last asserted.
 */
export interface Tenant {
    metadata: ResourceMetadata;
    info?: TenantInfo;
    /**
     * The current lifecycle state of the tenant. Output only.
     */
    state: TenantState;
}
/**
 * TenantAssertion identifies a tenant in the customer's own namespace — their
 *  org, company, or team identifier for an end user. Asserting a tenant
 *  upserts the tenant record in the workspace (keyed on `id` as the tenant's
 *  external_id) and associates the created resource with it.
 */
export interface TenantAssertion {
    /**
     * The tenant identifier in the customer's namespace (e.g. "acme-corp").
     *  Stored as the tenant record's external_id; stable across requests.
     */
    id: string;
    /**
     * Optional human-readable name for the tenant. Updates the tenant record's
     *  name on every assertion that provides it.
     */
    name?: string;
}
/**
 * TenantInfo provides read-only server-derived data about a tenant.
 */
export interface TenantInfo {
    /**
     * Number of subjects asserted under this tenant.
     */
    subjectCount: number;
    /**
     * Number of objectives associated with this tenant, across every surface —
     *  widget conversations and objectives created directly against the API
     *  alike. This is the footprint a delete would destroy, which is why it is
     *  worth the count query that populating `info` costs.
     */
    objectiveCount: number;
    /**
     * Number of widget sessions minted for this tenant that still exist.
     */
    widgetSessionCount: number;
}
/**
 * TenantReference is the read-only echo of a resource's tenant association,
 *  carrying both Cadenya's canonical id and the customer's own key.
 */
export interface TenantReference {
    /**
     * Cadenya's canonical tenant id.
     */
    id: string;
    /**
     * The tenant identifier in the customer's namespace, as asserted.
     */
    externalId: string;
    /**
     * Human-readable name of the tenant, when one has been asserted.
     */
    name?: string;
}
export interface TestTelemetryDestinationRequest {
    /**
     * The workspace whose secrets and trusted endpoints the test uses.
     */
    workspaceId?: string;
    /**
     * The configuration to test. It does not have to be saved: send the spec
     *  as it would be created or updated.
     */
    spec: TelemetryDestinationSpec;
}
/**
 * The outcome of a test. A destination that refuses the test span is a
 *  result, not an error: read `success` and `error`.
 */
export interface TestTelemetryDestinationResponse {
    /**
     * Whether the endpoint accepted the test span.
     */
    success: boolean;
    /**
     * The endpoint's HTTP status. Zero when it gave no answer.
     */
    statusCode?: number;
    /**
     * How long the request took.
     */
    latency?: string;
    /**
     * Why the test failed, such as `api.honeycomb.io answered 401`. Empty on
     *  success.
     */
    error?: string;
    /**
     * How many spans the endpoint reported it rejected while accepting the
     *  request.
     */
    rejectedSpans?: string;
}
/**
 * TokenUsage reports the tokens one LLM completion consumed, as the model's
 *  provider reported them.
 */
export interface TokenUsage {
    /**
     * Total input tokens, including tokens read from or written to the
     *  provider's prompt cache.
     */
    inputTokens: number;
    /**
     * Input tokens served from the provider's prompt cache. Unset when the
     *  provider reported none or does not report them.
     */
    cacheReadInputTokens?: number;
    /**
     * Input tokens written to the provider's prompt cache. Unset when the
     *  provider reported none or does not report them.
     */
    cacheWriteInputTokens?: number;
    /**
     * Total output tokens, including reasoning tokens.
     */
    outputTokens: number;
    /**
     * Output tokens spent on reasoning. Unset when the provider reported none
     *  or does not report them separately.
     */
    reasoningOutputTokens?: number;
}
/**
 * The current lifecycle state of the tool. Output only. Use the :omit and
 *  :restore actions to transition; tool set syncs may also update it.
 */
export type ToolState = 'STATE_UNSPECIFIED' | 'STATE_AVAILABLE' | 'STATE_OMITTED' | 'STATE_ARCHIVED';
export interface Tool {
    metadata: ResourceMetadata;
    spec: ToolSpec;
    /**
     * Details the server derives. Output only.
     */
    info?: ToolInfo;
    /**
     * The current lifecycle state of the tool. Output only. Use the :omit and
     *  :restore actions to transition; tool set syncs may also update it.
     */
    state: ToolState;
}
/**
 * ToolActions is everything a rule can do to the tools it applies to, and
 *  everything a tool can do to itself through its own `spec.actions`.
 */
export interface ToolActions {
    /**
     * Pre-call actions, applied in order. A later action on the same parameter
     *  path wins.
     */
    parameterActions?: Array<ToolParameterAction>;
    /**
     * Post-call actions, applied in order. Result transforms chain: each one
     *  reads the previous one's output. Not supported on bare tool sets.
     */
    resultActions?: Array<ToolResultAction>;
    /**
     * Whether matching tools expose their final call arguments in widget
     *  events. Unset means no opinion.
     */
    widgetArgumentExposure?: ToolWidgetArgumentExposure;
    /**
     * Optional automatic approval policy. Unset means no opinion.
     */
    autoMode?: AutoModeConfig;
}
export interface ToolApprovalRequested {
    /**
     * The ID of the objective tool call record. Use this ID with the ApproveToolCall or DenyToolCall RPCs to approve or deny the tool call.
     */
    toolCallId: string;
    /**
     * The tool awaiting approval.
     */
    tool?: CallableTool;
    /**
     * The name the model called the tool by, as it appears in the assistant
     *  message's toolCalls[].functionName.
     */
    llmToolName: string;
    /**
     * The arguments the tool will be called with once approved.
     */
    arguments?: Record<string, unknown>;
}
export interface ToolApproved {
    /**
     * The ID of the objective tool call record that was approved via the ApproveToolCall RPC.
     */
    toolCallId: string;
    /**
     * The tool that was approved.
     */
    tool?: CallableTool;
    /**
     * The name the model called the tool by, as it appears in the assistant
     *  message's toolCalls[].functionName.
     */
    llmToolName: string;
}
/**
 * ToolCallDecisionScore records a confidence score and its threshold result.
 */
export interface ToolCallDecisionScore {
    /**
     * The raw confidence score, in the inclusive range [0, 1].
     */
    score: number;
    /**
     * Whether this score passed its question's threshold under the selected mode.
     *  Equality never passes; None requires a lower score, All and Most a higher one.
     */
    passed: boolean;
}
/**
 * ToolCallDecisionScores records a completed automatic approval evaluation.
 */
export interface ToolCallDecisionScores {
    /**
     * The complete policy as it was configured at evaluation time.
     */
    autoMode: AutoModeConfig;
    /**
     * One result per question, in the same order as auto_mode.questions.
     */
    scores: Array<ToolCallDecisionScore>;
    /**
     * Whether the results satisfied the policy's passing mode.
     */
    approved: boolean;
}
export interface ToolCalled {
    /**
     * The ID of the objective tool call record that was executed.
     */
    toolCallId: string;
    /**
     * The tool that was called.
     */
    tool?: CallableTool;
    /**
     * The called tool's adapter configuration, including the bare adapter
     *  marker for bare tools. Lets a webhook consumer act on the call (e.g.
     *  detect a bare tool call and prepare to supply its content) without a
     *  round-trip to GetObjectiveToolCall.
     */
    config?: ToolSpec_Config;
    /**
     * The arguments passed to the tool.
     */
    arguments?: Record<string, unknown>;
    /**
     * Whether the runtime authorized this call's arguments to be exposed in
     *  public widget events. This records the resolved policy at call time so
     *  consumers do not need to re-evaluate the tool set's current rules.
     */
    argumentsExposedInWidgets?: boolean;
    /**
     * The name the model called the tool by, as it appears in the assistant
     *  message's toolCalls[].functionName. It can differ from the tool's own
     *  name, which Cadenya sanitizes for the model.
     */
    llmToolName: string;
}
export interface ToolDenied {
    /**
     * The ID of the objective tool call record that was denied via the DenyToolCall RPC.
     */
    toolCallId: string;
    /**
     * The memo provided by the reviewer when denying the tool call. This is passed to the agent to provide further instructions.
     */
    memo: string;
    /**
     * The tool that was denied.
     */
    tool?: CallableTool;
    /**
     * The name the model called the tool by, as it appears in the assistant
     *  message's toolCalls[].functionName.
     */
    llmToolName: string;
}
/**
 * ToolEffective is what a tool comes to once its tool set's rules and its own
 *  actions are applied: the schema the model is shown and every action in
 *  effect, each with where it came from. It is worked out on every read from
 *  the tool and the tool set's current rules; nothing here is stored on the
 *  tool. Pin actions are treated as satisfied, since a read has no objective.
 */
export interface ToolEffective {
    /**
     * The parameter schema the model is shown: the tool's `spec.parameters`
     *  with the parameters hidden by the actions in effect removed.
     */
    parameters?: Record<string, unknown>;
    /**
     * The parameter actions in effect, in the order they apply. When several
     *  rules act on the same parameter path only the winning action is listed:
     *  the one from the lowest rule, or from the tool itself.
     */
    parameterActions: Array<ToolEffective_ParameterAction>;
    /**
     * The result actions in effect, in the order they run.
     */
    resultActions: Array<ToolEffective_ResultAction>;
    /**
     * The automatic approval policy in effect, when one is set.
     */
    autoMode?: ToolEffective_AutoMode;
    /**
     * The widget argument exposure decision in effect, when one is set.
     */
    widgetArgumentExposure?: ToolEffective_WidgetArgumentExposure;
    /**
     * Whether a call to this tool is gated, by the tool's own
     *  `spec.requiresApproval` or by an auto mode policy.
     */
    requiresApproval: boolean;
    /**
     * Rules that failed to evaluate for this tool.
     */
    ruleErrors: Array<ToolEffective_RuleError>;
}
export interface ToolEffective_AutoMode {
    config: AutoModeConfig;
    source: ToolEffective_Source;
}
export interface ToolEffective_ParameterAction {
    action: ToolParameterAction;
    source: ToolEffective_Source;
}
export interface ToolEffective_ResultAction {
    action: ToolResultAction;
    source: ToolEffective_Source;
}
/**
 * A rule whose `when` expression failed to evaluate for this tool.
 */
export interface ToolEffective_RuleError {
    rule: Source_Rule;
    message: string;
    /**
     * True when the rule was applied anyway because it carries an auto mode
     *  policy: an approval gate fails closed.
     */
    applied: boolean;
}
/**
 * Where an action came from.
 */
export type ToolEffective_Source = ToolEffective_Source_Rule | ToolEffective_Source_Tool;
export interface ToolEffective_WidgetArgumentExposure {
    enabled: boolean;
    source: ToolEffective_Source;
}
/**
 * ToolElicitationRequested reports that a tool's server asked for input and
 *  the request is open for a response. Respond with the
 *  RespondToObjectiveElicitation RPC. The tool call waits until every
 *  elicitation of its current turn has a response.
 */
export interface ToolElicitationRequested {
    /**
     * The ID of the objective tool call record that is waiting for input.
     */
    toolCallId: string;
    /**
     * The elicitation, including its message and requested schema.
     */
    elicitation: ObjectiveElicitation;
    /**
     * The tool whose server is asking for input.
     */
    tool?: CallableTool;
    /**
     * The name the model called the tool by, as it appears in the assistant
     *  message's toolCalls[].functionName.
     */
    llmToolName: string;
}
/**
 * The responder's choice.
 */
export type ToolElicitationRespondedAction = 'ELICITATION_ACTION_UNSPECIFIED' | 'ELICITATION_ACTION_ACCEPT' | 'ELICITATION_ACTION_DECLINE' | 'ELICITATION_ACTION_CANCEL';
/**
 * ToolElicitationResponded reports that an elicitation received a response.
 */
export interface ToolElicitationResponded {
    /**
     * The ID of the objective tool call record that was waiting for input.
     */
    toolCallId: string;
    /**
     * The ID of the elicitation that was responded to.
     */
    elicitationId: string;
    /**
     * The responder's choice.
     */
    action: ToolElicitationRespondedAction;
    /**
     * The profile that responded.
     */
    respondedBy?: Profile;
    /**
     * The submitted input. Set only when action is ELICITATION_ACTION_ACCEPT.
     */
    content?: Record<string, unknown>;
    /**
     * The tool whose server asked for input.
     */
    tool?: CallableTool;
    /**
     * The name the model called the tool by, as it appears in the assistant
     *  message's toolCalls[].functionName.
     */
    llmToolName: string;
}
export interface ToolError {
    /**
     * The ID of the objective tool call record that encountered an error during execution.
     */
    toolCallId: string;
    message: string;
    /**
     * The tool that failed.
     */
    tool?: CallableTool;
    /**
     * The name the model called the tool by, as it appears in the assistant
     *  message's toolCalls[].functionName.
     */
    llmToolName: string;
}
export interface ToolInfo {
    toolSet?: ResourceMetadata;
    createdBy?: Profile;
    /**
     * Content signature identifying the tool within its tool set: a hash of the
     *  sanitized llm_tool_name, description, and canonical parameters. Two tools
     *  with the same llm_tool_name but different parameters or description (as
     *  MCP servers may return per user) have distinct signatures. Computed over
     *  the raw spec — rules do not change a tool's signature.
     */
    signature: string;
    /**
     * What the tool comes to once its tool set's rules and its own actions are
     *  applied, with the source of each action. Worked out on every read.
     */
    effective?: ToolEffective;
}
/**
 * A pre-call action. Parameter actions rewrite the tool's parameter
 *  schema as presented to the model and the arguments the model supplies
 *  when it calls the tool. Both sides are always kept in agreement: a
 *  parameter that is hidden from the schema is also stripped from (or
 *  forced in) the arguments, so the model can neither see nor smuggle it.
 *
 *  Actions are evaluated in order and a later action on the same path wins (a
 *  `set` followed by a `remove` leaves the parameter removed). An action whose
 *  `path` does not exist in a tool's parameter schema changes nothing in the
 *  schema the model sees, so one rule can cover tools of different shapes. At
 *  call time the model's arguments still cannot widen what it controls:
 *  `remove` strips the path whether or not it is declared, and `set` and `pin`
 *  overwrite a value the model sent at an undeclared path while injecting
 *  nothing into tools that lack the parameter.
 *
 *  A path is dotted: each segment is a property name, so `filter.workspaceId`
 *  addresses `properties.filter.properties.workspaceId` in the schema and
 *  `arguments.filter.workspaceId` in the call. Only object properties are
 *  addressable; there is no array indexing, wildcarding or filtering.
 */
export type ToolParameterAction = ToolParameterAction_RemoveVariant | ToolParameterAction_SetVariant | ToolParameterAction_PinVariant;
/**
 * Default: ON_MISSING_FAIL.
 */
export type ToolParameterActionPinOnMissing = 'ON_MISSING_UNSPECIFIED' | 'ON_MISSING_FAIL' | 'ON_MISSING_SKIP';
/**
 * Bind the parameter to one of the objective's pinned parameters. It is
 *  deleted from the schema (including any `required` entry), and on every
 *  call the pinned value is written into the arguments, overwriting
 *  anything the model supplied.
 *  This is the authoritative-value action: the model never sees the
 *  parameter and cannot influence it.
 *
 *  `pin` differs from `set` with `{{ pinned_parameters.key }}` only in
 *  how a missing key is handled (see `on_missing`) and in intent —
 *  reading the tool set config, `pin` says "this comes from the caller".
 */
export interface ToolParameterAction_Pin {
    path: string;
    /**
     * Key into the objective's pinned_parameters map. Need not equal the
     *  last segment of `path` — this is how a pinned `orgId` reaches a
     *  tool whose parameter is named `organizationId`.
     */
    pinnedParameter: string;
    /**
     * Default: ON_MISSING_FAIL.
     */
    onMissing: ToolParameterActionPinOnMissing;
}
/**
 * Remove the parameter entirely. It is deleted from the schema
 *  (including any `required` entry) and stripped from the arguments if
 *  the model supplies it anyway. The tool receives no value for it — the
 *  upstream default, if any, applies. Use this to save context on
 *  parameters the model has no business setting (pagination cursors,
 *  expansion flags, debug toggles).
 */
export interface ToolParameterAction_Remove {
    path: string;
}
/**
 * Force the parameter to a value. It is deleted from the schema
 *  (including any `required` entry), and on every call the rendered
 *  value is written into the arguments, overwriting anything the model
 *  supplied.
 *
 *  `value_template` is a Liquid template rendered against the objective:
 *
 *    {{ pinned_parameters.<key> }}  the objective's pinned parameters
 *    {{ objective.id }}             the objective's id
 *    {{ objective.external_id }}    the objective's external id
 *    {{ objective.labels.<key> }}   the objective's labels
 *
 *  Templates render with strict variables: referencing a pinned
 *  parameter or label that does not exist fails the call rather than
 *  rendering an empty value.
 *
 *  Tool set secrets are intentionally not exposed here: the values an
 *  action sets are recorded as tool call arguments in events and tool call
 *  history, and would leak. Use adapter headers for credentials.
 *
 *  The rendered string is coerced to the parameter's declared schema
 *  type: for a non-string parameter (integer, number, boolean, object,
 *  array) the output is parsed as JSON. A value that fails to parse
 *  errors the tool call. Prefer `pin` when the value is simply a pinned
 *  parameter — it fails loudly when the key is absent instead of
 *  rendering an empty string.
 */
export interface ToolParameterAction_Set {
    path: string;
    valueTemplate: string;
}
export interface ToolResult {
    toolCallId: string;
    /**
     * The content returned by the tool. Live streams carry it too, with media
     *  blocks as short-lived signed URLs, exactly as ListObjectiveEvents does.
     */
    result: ObjectiveToolCallResult;
    /**
     * The tool that returned the result.
     */
    tool?: CallableTool;
    /**
     * The name the model called the tool by, as it appears in the assistant
     *  message's toolCalls[].functionName.
     */
    llmToolName: string;
}
/**
 * A post-call action. Result actions rewrite a tool call's result after
 *  the adapter returns and before it is recorded: the transformed content
 *  is what is stored and what the model reads (ObjectiveToolCallResult
 *  content). The adapter's raw response is kept in the tool call's debug
 *  log for operators; it is not otherwise retained.
 *
 *  Result actions apply to MCP, OpenAPI and HTTP tool sets. They are not
 *  supported on bare tool sets — a bare tool's content is supplied by an
 *  external consumer, so there is nothing for the platform to reshape —
 *  and a tool set whose adapter is `bare` rejects rules that carry
 *  result actions.
 *
 *  When several matching rules carry transforms they run in rule order,
 *  each one reading the previous one's output.
 */
export type ToolResultAction = ToolResultAction_TransformVariant;
/**
 * Default: ON_ERROR_RAW_CONTENT.
 */
export type ToolResultActionTransformOnError = 'ON_ERROR_UNSPECIFIED' | 'ON_ERROR_RAW_CONTENT' | 'ON_ERROR_FAIL';
/**
 * Replace the result's text content with a rendered Liquid template.
 *  Used to compact verbose responses to the fields the model actually
 *  needs, or to rewrite a JSON response into a smaller JSON document.
 *
 *  `content_template` is rendered against the call:
 *
 *    {{ result.text }}        the result's text content (text blocks
 *                             joined with newlines)
 *    {{ result.json }}        result.text parsed as JSON — objects and
 *                             arrays are navigable (`result.json.items`,
 *                             `| map: "id"`); absent when the text is not
 *                             valid JSON
 *    {{ result.blocks }}      every content block: [{type, text?,
 *                             mime_type?, size_bytes?}]
 *    {{ parameters }}         the arguments the tool was called with,
 *                             after parameter actions were applied
 *    {{ tool.name }}          the tool's metadata.name
 *    {{ tool.llm_tool_name }} the name the model called it by
 *    {{ pinned_parameters }}  the objective's pinned parameters
 *    {{ objective.id }} / {{ objective.external_id }} /
 *    {{ objective.labels.<key> }}
 *
 *  Templates render with strict variables: referencing `result.json` on
 *  a non-JSON result, or any other undefined variable, is a render error
 *  and `on_error` decides the outcome. The `json` filter pretty-prints a
 *  value as JSON; `sanitized_json` emits it compact and escaped for
 *  embedding.
 *
 *  Transforms are text-only. `result.text` and `result.json` are built
 *  from the result's text blocks; media blocks (images, audio) are opaque
 *  to the template and pass through unchanged. The rendered text replaces
 *  the text blocks as a single text block. A result with no text blocks
 *  at all (an image-only or audio-only result) is out of scope: the
 *  transform is skipped, the result is recorded as returned, and the
 *  skip is noted in the tool call's debug log — this is not an `on_error`
 *  case, nothing was attempted. The one exception is `expect_json`, where
 *  a result with no text is a violated precondition and `on_error`
 *  applies.
 */
export interface ToolResultAction_Transform {
    contentTemplate: string;
    /**
     * Default: ON_ERROR_RAW_CONTENT.
     */
    onError: ToolResultActionTransformOnError;
    /**
     * Require the tool result to have text content that parses as JSON
     *  before rendering. A non-JSON (or text-less) result is then an error
     *  subject to `on_error` even if the template never reads
     *  `result.json`. Off by default: `result.json` is simply absent for
     *  non-JSON results, and text-less results skip the transform.
     */
    expectJson: boolean;
}
/**
 * ToolRule is a policy on a tool set: a `when` expression that selects tools
 *  and the actions applied to every tool it selects.
 *
 *  A tool set's rules are an ordered list. Every enabled rule whose `when` is
 *  true for a tool applies to that tool. When two rules disagree about the same
 *  thing (the same parameter path, the auto mode policy, widget argument
 *  exposure) the rule lower in the list wins. A match never stops later rules
 *  from being evaluated. Put broad rules at the top and narrow rules at the
 *  bottom.
 */
export interface ToolRule {
    /**
     * The rule's identifier.
     */
    id: string;
    /**
     * A short name for the rule. Unique within the tool set, compared without
     *  regard to case, and returned as written.
     */
    name: string;
    /**
     * Why the rule exists.
     */
    description?: string;
    /**
     * A CEL expression that selects the tools this rule applies to. It must
     *  return a boolean and is evaluated against one variable, `tool`. An empty
     *  expression matches every tool in the set.
     *
     *    tool.name.startsWith("list_")
     *    tool.hasParameter("workspaceId")
     *    tool.openapi.method == "DELETE"
     *
     *  The expression is compiled and type-checked when the rule is saved.
     */
    when: string;
    /**
     * What the rule does to the tools it applies to.
     */
    actions?: ToolActions;
    /**
     * When true the rule is kept but not evaluated.
     */
    disabled: boolean;
    /**
     * Zero-based place of the rule in the tool set's evaluation order.
     */
    position: number;
    createdAt?: string;
    updatedAt?: string;
}
/**
 * The current lifecycle state of the tool set. Output only. Tool sets are
 *  created STATE_ACTIVE; use the :archive and :unarchive actions to
 *  transition between states.
 */
export type ToolSetState = 'STATE_UNSPECIFIED' | 'STATE_ACTIVE' | 'STATE_ARCHIVED';
export interface ToolSet {
    metadata: ResourceMetadata;
    spec: ToolSetSpec;
    /**
     * Tool set information
     */
    info?: ToolSetInfo;
    /**
     * The current lifecycle state of the tool set. Output only. Tool sets are
     *  created STATE_ACTIVE; use the :archive and :unarchive actions to
     *  transition between states.
     */
    state: ToolSetState;
    /**
     * Set when this is the agent's client tools tool set: the bare tool set
     *  Cadenya manages to hold the client tools sent when objectives for that
     *  agent are created. Such a tool set is read-only: it cannot be updated,
     *  archived, deleted, have tools added or changed, or be assigned to a
     *  variation. Output only.
     */
    clientToolsAgentId?: string;
}
export type ToolSetAdapter = ToolSetAdapter_McpVariant | ToolSetAdapter_HttpVariant | ToolSetAdapter_OpenapiVariant | ToolSetAdapter_BareVariant;
/**
 * Approval filters that will automatically set the approval requirement on tools synced from an external source
 */
export type ToolSetAdapter_ApprovalRequirementFilter = ToolSetAdapter_ApprovalRequirementFilter_Always | ToolSetAdapter_ApprovalRequirementFilter_Only;
export type ToolSetAdapterAttributeFilterAttribute = 'ATTRIBUTE_UNSPECIFIED' | 'ATTRIBUTE_NAME' | 'ATTRIBUTE_TITLE' | 'ATTRIBUTE_DESCRIPTION' | 'ATTRIBUTE_LLM_TOOL_NAME';
/**
 * Single attribute filter
 */
export interface ToolSetAdapter_AttributeFilter {
    attribute: ToolSetAdapterAttributeFilterAttribute;
    matcher?: ToolSetAdapter_StringMatcher;
}
/**
 * Bare tool sets define tools without an execution adapter. A bare tool
 *  call doesn't fire anything: the objective's workflow pauses and waits
 *  for an external API consumer to set the tool call's content (e.g.
 *  human-in-the-loop tools, or a reverse harness that polls for pending
 *  tool calls, executes locally, and reports results back via
 *  SetToolCallContent).
 */
export interface ToolSetAdapter_Bare {
    /**
     * How long to wait for content to be set before the tool call errors.
     *  If unset, the call waits indefinitely.
     *  A duration string in seconds, such as "3600s".
     */
    contentTimeout?: string;
}
export interface ToolSetAdapter_HTTP {
    /**
     * Base URL for dispatching tool calls.
     *
     *  May be templated. Two reference forms are supported, and they resolve
     *  in a single pass each so neither can inject into the other:
     *
     *    ${SECRET_NAME}                 a workspace or tool set secret
     *    {{ pinned_parameters.<key> }}  the objective's pinned parameters
     *      (see CreateObjectiveRequest.pinned_parameters)
     *
     *  Pinned parameters are what make a per-tenant host possible: one tool
     *  set can serve every customer of a product that assigns each of them
     *  their own subdomain, e.g.
     *
     *    https://{{ pinned_parameters.tenant }}.example.com
     *
     *  Because the value may be a template rather than a literal URL, this
     *  field is not constrained to a URI shape. It is validated as an
     *  absolute http(s) URL after references are resolved, both on write
     *  (with references stubbed) and again before each tool call.
     */
    baseUrl?: string;
    headers?: Record<string, string>;
}
/**
 * Defines behavior for just-in-time capable tool set adapters (IE: MCP).
 */
export interface ToolSetAdapter_JustInTime {
    enabled?: boolean;
    /**
     * If set, an objective will automatically be failed if tools cannot be loaded
     *  in the initial stages of an objective being created. Tools are loaded asynchronously,
     *  so this setting is useful for ensuring that an objective continued any further if tools are not available.
     */
    failObjectiveOnToolListError?: boolean;
}
export interface ToolSetAdapter_MCP {
    url?: string;
    headers?: Record<string, string>;
    /**
     * Include/exclude with flat filters
     */
    includeTools?: ToolSetAdapter_ToolFilter;
    excludeTools?: ToolSetAdapter_ToolFilter;
    /**
     * Setting for how to assign tool approval requirements when they are synced from an MCP server
     */
    toolApprovals?: ToolSetAdapter_ApprovalRequirementFilter;
    /**
     * When enabled, tools are loaded from the MCP server just-in-time at
     *  objective creation using the objective's resolved secrets, instead of
     *  being synced ahead of time. Just-in-time tool sets are excluded from
     *  the background sync system.
     */
    justInTime?: ToolSetAdapter_JustInTime;
    /**
     * How long a tool call waits for a response when the server asks for
     *  input (an elicitation). When the time passes with no response, the
     *  tool call fails. Defaults to 24 hours.
     */
    elicitationTimeout?: string;
    /**
     * How long a tool call waits when the server answers it with a
     *  long-running task. The time keeps running while the task waits for
     *  input. When it passes, the task is cancelled and the tool call fails.
     *  Defaults to 24 hours.
     */
    taskTimeout?: string;
    /**
     * Offer this server's skills to agents that use the tool set. The
     *  server must support the MCP skills extension; one that does not
     *  simply has no skills. Off by default.
     */
    skillsEnabled?: boolean;
}
export type ToolSetAdapter_OpenAPI = ToolSetAdapter_OpenAPI_Url | ToolSetAdapter_OpenAPI_UploadId;
/**
 * String matching operations
 */
export type ToolSetAdapter_StringMatcher = ToolSetAdapter_StringMatcher_Exact | ToolSetAdapter_StringMatcher_StartsWith | ToolSetAdapter_StringMatcher_EndsWith | ToolSetAdapter_StringMatcher_Contains | ToolSetAdapter_StringMatcher_Regex;
export type ToolSetAdapterToolFilterOperator = 'OPERATOR_UNSPECIFIED' | 'OPERATOR_AND' | 'OPERATOR_OR';
/**
 * Top-level filter with simple boolean logic (no nesting)
 */
export interface ToolSetAdapter_ToolFilter {
    filters?: Array<ToolSetAdapter_AttributeFilter>;
    operator: ToolSetAdapterToolFilterOperator;
}
/**
 * A single event in the tool set's operation timeline.
 */
export interface ToolSetEvent {
    /**
     * Metadata for this operation event.
     */
    metadata: OperationMetadata;
    /**
     * The tool set this event is associated with.
     */
    toolSetId: string;
    /**
     * The event payload.
     */
    event: ToolSetEventData;
    info?: ToolSetEventInfo;
}
/**
 * Event payload for a tool set operation.
 */
export type ToolSetEventData = ToolSetEventData_SyncStarted | ToolSetEventData_SyncCompleted | ToolSetEventData_SyncFailed | ToolSetEventData_SyncDisabled;
export interface ToolSetEventInfo {
    toolSet?: ResourceMetadata;
    createdBy?: Profile;
}
export interface ToolSetInfo {
    toolCount: number;
    agentCount: number;
    lastSync?: string;
    createdBy?: Profile;
    availableTools: number;
    omittedTools: number;
    /**
     * Automatic syncing stopped after 24 consecutive failures. A successful
     *  manually triggered sync enables it again.
     */
    syncDisabled: boolean;
    /**
     * Number of consecutive failed syncs. Reset to zero on success.
     */
    consecutiveFailureCount: number;
    /**
     * The most recent sync failure, cleared on success.
     */
    lastSyncError: string;
}
export interface ToolSetSecret {
    metadata: ResourceMetadata;
    spec: ToolSetSecretSpec;
    /**
     * Tool set secret information
     */
    info?: ToolSetSecretInfo;
}
export interface ToolSetSecretInfo {
    lastUsedAt?: string;
    createdBy?: Profile;
}
export interface ToolSetSecretSpec {
    /**
     * The secret value. It is write-only: no read returns it, and a revision
     *  snapshot never holds it. Set this or `remote`, not both; on create one of
     *  them is required. On update, a non-empty value replaces the stored value
     *  or the remote source, and an empty value keeps the current source.
     */
    value?: string;
    /**
     * Fetch the value from an endpoint you host each time a template needs it,
     *  instead of storing it. Cadenya POSTs a signed RemoteSecretRequest to the
     *  URL and uses the value in the RemoteSecretResponse. Set this or `value`,
     *  not both. Setting it on an update erases the stored value. Reads return
     *  it.
     */
    remote?: RemoteSecretSource;
}
/**
 * Output only. Use the :omit and :restore actions to change it; a tool set
 *  sync archives a skill its server stopped offering.
 */
export type ToolSetSkillState = 'STATE_UNSPECIFIED' | 'STATE_AVAILABLE' | 'STATE_OMITTED' | 'STATE_ARCHIVED';
/**
 * ToolSetSkill is a skill an MCP tool set's server offers, as the server
 *  described it at the last sync. Cadenya holds the description and the list
 *  of the skill's files, not the body: an objective fetches the body from the
 *  server the first time its model uses the skill.
 */
export interface ToolSetSkill {
    /**
     * metadata.name is the skill's name on its server.
     */
    metadata: ResourceMetadata;
    spec: ToolSetSkillSpec;
    /**
     * Details the server derives. Output only.
     */
    info: ToolSetSkillInfo;
    /**
     * Output only. Use the :omit and :restore actions to change it; a tool set
     *  sync archives a skill its server stopped offering.
     */
    state: ToolSetSkillState;
}
/**
 * ToolSetSkillInfo is read-only data about a tool set's skill.
 */
export interface ToolSetSkillInfo {
    toolSet: ResourceMetadata;
    /**
     * Identifies this revision of the skill within its tool set: a hash of the
     *  URI, the frontmatter and the files. A skill that changes on the server
     *  becomes a new ToolSetSkill and the old one is archived.
     */
    signature: string;
    /**
     * SHA-256 digest of the skill's SKILL.md, in the form "sha256:<hex>".
     */
    contentDigest: string;
    /**
     * Size of the skill's SKILL.md in bytes.
     */
    sizeBytes: string;
    /**
     * When the skill was first seen on the server.
     */
    createdAt?: string;
}
/**
 * ToolSetSkillSource names the tool set whose server an objective skill comes
 *  from. The skill's body is the server's: treat it as you would a result of
 *  one of the tool set's tools.
 */
export interface ToolSetSkillSource {
    /**
     * The tool set. It may have been changed or deleted since.
     */
    toolSet: BareMetadata;
    /**
     * The tool set's skill as it was when the objective was created.
     */
    toolSetSkill: BareMetadata;
    /**
     * The resource URI of the skill's SKILL.md on the server.
     */
    uri: string;
}
/**
 * ToolSetSkillSpec is what the server said about the skill. It cannot be
 *  edited: it changes when the server's skill does and the tool set syncs.
 */
export interface ToolSetSkillSpec {
    /**
     * The resource URI of the skill's SKILL.md on the server.
     */
    uri: string;
    /**
     * When to use the skill, as the model is shown it.
     */
    description: string;
    /**
     * The skill's SKILL.md frontmatter as the server sent it. Stored and
     *  returned unchanged. No field of it grants the skill anything.
     */
    frontmatter?: Record<string, unknown>;
    /**
     * Every file of the skill, SKILL.md included.
     */
    resources: Array<SkillResource>;
}
export interface ToolSetSpec {
    description?: string;
    adapter: ToolSetAdapter;
    /**
     * The tool set's secrets, identified by normalized name. Order has no
     *  meaning. Values are write-only; reads return names only.
     *
     *  On create, the tool set and its secrets are written together, so the first
     *  sync and source validation already use them. On update, selecting
     *  spec.secrets in update_mask replaces the set: names not listed are
     *  deleted, listed names are created or have their value replaced, and a
     *  listed name without a value keeps its stored value. An empty masked list
     *  deletes every secret. Without a mask, a non-empty list creates or updates
     *  the listed secrets and deletes nothing.
     */
    secrets?: Array<ToolSetSpec_Secret>;
}
/**
 * A secret scoped to this tool set. Adapter headers and tool configuration
 *  reference it as `{{ secrets.NAME }}`. The same secrets are managed one at
 *  a time through the tool set secret operations.
 */
export interface ToolSetSpec_Secret {
    /**
     * Secret name, normalized to upper case with characters outside A-Z, 0-9
     *  and _ replaced by _. It is also the secret's external id, so
     *  `{{ secrets.<name> }}` resolves to it.
     */
    name: string;
    /**
     * Secret value. Write-only: never returned by any API, so reads list names
     *  with an empty value. Set this or `remote`, not both. One of them is
     *  required for a secret the tool set does not have yet; on update, an
     *  entry with neither keeps the secret's current source.
     */
    value?: string;
    /**
     * Fetch the value from an endpoint you host instead of storing it. See
     *  WorkspaceSecretSpec.remote. Reads return it.
     */
    remote?: RemoteSecretSource;
}
/**
 * ToolSetUsage describes one agent variation that uses the tool set (or, when
 *  filtering by tool, an individual tool within it).
 */
export interface ToolSetUsage {
    /**
     * Metadata for the agent variation the assignment belongs to.
     */
    agentVariation: ResourceMetadata;
    /**
     * Metadata for the variation's parent agent.
     */
    agent: ResourceMetadata;
    /**
     * Metadata for the model assigned to the variation.
     */
    model: ResourceMetadata;
    /**
     * When the assignment was created.
     */
    assignedAt: string;
}
export interface ToolSpec {
    description: string;
    requiresApproval: boolean;
    /**
     * The tool's JSON Schema, as handed to the LLM. Required, but may be the
     *  empty object `{}` for a tool that takes no arguments. Requiring it rather
     *  than defaulting it means a misspelled field name (`inputSchema`, say) is a
     *  400 instead of a silently parameterless tool.
     */
    parameters: Record<string, unknown>;
    /**
     * Configuration for this specific tool. Its transport is derived from the
     *  tool set adapter, while details such as endpoint and method are stored on
     *  the tool itself.
     *
     *  Required, and exactly one adapter must be set.
     */
    config: ToolSpec_Config;
    /**
     * The name provided to the LLM, which may differ from the metadata.name on the tool.
     *  LLMs have specific length and format requirements, and tool set sources may not comply
     *  with them, so Cadenya does its best to format names into a usable format.
     */
    llmToolName?: string;
    /**
     * The tool's own actions. They apply after every rule on the tool set, so
     *  they win every conflict; the tool's result transforms run last. Only
     *  allowed on tools managed through the API: a tool that comes from a sync
     *  or from just-in-time loading is replaced when its upstream definition
     *  changes, so use a rule with `tool.name == "..."` for those.
     */
    actions?: ToolActions;
}
/**
 * Config defines the adapter to use for the tool.
 *  This is used to determine how the tool is called.
 *  For example, if the tool is an HTTP tool, the adapter will be Http.
 *  If the tool is an inline tool, the adapter will be Inline.
 */
export type ToolSpec_Config = ToolSpec_Config_Http | ToolSpec_Config_Mcp | ToolSpec_Config_Openapi | ToolSpec_Config_Bare;
/**
 * ToolTaskFinished reports that a tool call stopped waiting for its task.
 *  A completed task is followed by the tool result event.
 */
export interface ToolTaskFinished {
    /**
     * The ID of the objective tool call record that waited for the task.
     */
    toolCallId: string;
    /**
     * The task in its final state.
     */
    task: ObjectiveToolCallTask;
    /**
     * The tool whose server ran the task.
     */
    tool?: CallableTool;
    /**
     * The name the model called the tool by, as it appears in the assistant
     *  message's toolCalls[].functionName.
     */
    llmToolName: string;
}
/**
 * ToolTaskStarted reports that a tool's server answered a call with a
 *  long-running task. The tool call waits for the task; no action is needed.
 */
export interface ToolTaskStarted {
    /**
     * The ID of the objective tool call record that waits for the task.
     */
    toolCallId: string;
    /**
     * The task as the server first reported it.
     */
    task: ObjectiveToolCallTask;
    /**
     * The tool whose server started the task.
     */
    tool?: CallableTool;
    /**
     * The name the model called the tool by, as it appears in the assistant
     *  message's toolCalls[].functionName.
     */
    llmToolName: string;
}
/**
 * Controls whether matching tool calls may expose their final arguments to
 *  visitor-facing widget events. The message's presence means its rule or tool
 *  has an opinion; enabled selects whether that opinion is on or off.
 */
export interface ToolWidgetArgumentExposure {
    enabled: boolean;
}
/**
 * TracingContext carries a W3C Trace Context. The field names match the
 *  header names, so an OpenTelemetry propagator can inject into it directly.
 */
export interface TracingContext {
    /**
     * The W3C traceparent header value: version, trace ID, span ID and flags.
     */
    traceparent?: string;
    /**
     * The W3C tracestate header value. Passed along unchanged on the link.
     */
    tracestate?: string;
    /**
     * The W3C baggage header value. Stored with the objective.
     */
    baggage?: string;
}
/**
 * A host that tool sets in the account may send requests to.
 *
 *  Tool sets attach their configured credentials, such as secrets rendered
 *  into headers, to every request they make. Every outbound tool set request
 *  (source validation, sync, preview and tool calls, including redirects) is
 *  checked against the account's trusted endpoints after all templates are
 *  resolved, and a request to any other host is refused. This keeps a tool
 *  set or a pinned parameter from pointing those credentials at a host the
 *  account never chose.
 */
export interface TrustedEndpoint {
    metadata: AccountResourceMetadata;
    spec: TrustedEndpointSpec;
    info?: TrustedEndpointInfo;
}
export interface TrustedEndpointInfo {
    /**
     * The profile that added the trusted endpoint.
     */
    createdBy?: Profile;
}
export interface TrustedEndpointSpec {
    /**
     * The trusted host, with an optional port (default 443). Either an exact
     *  host such as "api.stripe.com", or a wildcard covering exactly one label,
     *  such as "*.acme.com", which matches "t1.acme.com" but not "acme.com" or
     *  "a.t1.acme.com". A scheme, path or credentials are not allowed. The host
     *  must be fully qualified and end in a known top-level domain (.com, .io),
     *  and neither it nor a wildcard's domain may be a public suffix such as
     *  "com", "co.uk" or "vercel.app".
     *  The host is normalized (lowercased, converted to ASCII) when saved.
     */
    host: string;
}
/**
 * Restore an archived pool to INACTIVE; activate it separately to route requests.
 */
export interface UnarchiveAgentPoolRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * AgentPool ID. Accepts the canonical `apool_…` form or the `external_id:<value>` form.
     */
    id?: string;
}
/**
 * Unarchive agent request
 */
export interface UnarchiveAgentRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Agent ID. Accepts the canonical `agent_…` form or the `external_id:<value>` form.
     */
    id?: string;
}
/**
 * Unarchive tool set request
 */
export interface UnarchiveToolSetRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Tool set ID. Accepts the canonical ts_… form or the
     *  external_id:<value> form.
     */
    id?: string;
}
/**
 * Unarchive widget request.
 */
export interface UnarchiveWidgetRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Widget ID. Accepts the canonical `wgt_…` form or the `external_id:<value>` form.
     */
    id?: string;
}
/**
 * Unpublish agent request
 */
export interface UnpublishAgentRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Agent ID. Accepts the canonical `agent_…` form or the `external_id:<value>` form.
     */
    id?: string;
}
export interface UpdateAIProviderKeyRequest {
    /**
     * The workspace the key belongs to.
     */
    workspaceId?: string;
    /**
     * The key to update.
     */
    id?: string;
    metadata?: UpdateResourceMetadata;
    spec?: AIProviderKeySpec;
    /**
     * Fields to update.
     */
    updateMask?: string;
    /**
     * Field-level credential changes. This is independent of update_mask;
     *  legacy clients may continue replacing spec.credentials atomically.
     */
    credentialPatch?: AIProviderCredentialPatch;
}
export interface UpdateAPIKeyRequest {
    /**
     * The API key to update. Accepts the canonical `apikey_…` form or the `external_id:<value>` form.
     */
    id?: string;
    metadata?: UpdateAccountResourceMetadata;
    spec?: APIKeySpec;
    /**
     * Fields to update. Selecting spec.workspace_assignments replaces the whole
     *  set; selecting spec.all_workspaces turns the all-workspaces grant on or
     *  off. Turning it off keeps the workspaces the key currently reaches.
     */
    updateMask?: string;
}
/**
 * UpdateAccountResourceMetadata contains the user-provided fields for updating
 *  an account-scoped resource. Read-only fields (id, account_id, profile_id) are excluded
 *  since they are set by the server.
 */
export interface UpdateAccountResourceMetadata {
    /**
     * Human-readable name for the resource (e.g., "Production API Key", "Staging Workspace")
     */
    name: string;
    /**
     * External ID for the resource (e.g., a workflow ID from an external system)
     */
    externalId?: string;
    /**
     * Key-value pairs for categorization and filtering. Values are 0-63
     *  alphanumeric characters with "-", "_", or "." allowed between; keys
     *  follow the same shape and additionally accept an optional DNS-subdomain
     *  prefix (e.g. "cadenya.com/") of at most 253 characters.
     *  Examples: {"environment": "production", "team": "platform", "version": "v2"}
     */
    labels?: Record<string, string>;
}
export interface UpdateAgentJudgeRequest {
    workspaceId?: string;
    agentId?: string;
    id?: string;
    metadata?: UpdateResourceMetadata;
    spec?: AgentJudgeSpec;
    /**
     * Replace metadata fields or complete trigger, rubric and modelConfigs sections.
     */
    updateMask: string;
}
/**
 * Update agent pool request
 */
export interface UpdateAgentPoolRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * AgentPool ID. Accepts the canonical `apool_…` form or the `external_id:<value>` form.
     */
    id?: string;
    metadata?: UpdateResourceMetadata;
    spec?: AgentPoolUpdateSpec;
    /**
     * Fields to update. Only metadata and spec are mutable; top-level state and info
     *  paths are invalid. spec.assignments replaces the entire membership list.
     *  A spec mask replaces the full spec; * replaces all mutable fields.
     *  Without a mask, infer paths from non-empty fields. Empty or omitted
     *  membership then leaves the existing list unchanged. Element/index paths
     *  are invalid. Validate the merged pool atomically: an empty description
     *  or membership (including an explicitly masked empty list) is invalid.
     */
    updateMask?: string;
}
/**
 * Update agent request
 */
export interface UpdateAgentRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Agent ID. Accepts the canonical `agent_…` form or the `external_id:<value>` form.
     */
    id?: string;
    metadata?: UpdateResourceMetadata;
    spec?: AgentSpec;
    /**
     * Fields to update
     */
    updateMask?: string;
}
/**
 * Update agent schedule request.
 */
export interface UpdateAgentScheduleRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Agent ID. Accepts the canonical `agent_…` form or the `external_id:<value>` form.
     */
    agentId?: string;
    /**
     * Schedule ID. Accepts the canonical `as_…` form or the `external_id:<value>` form.
     */
    id?: string;
    metadata?: UpdateResourceMetadata;
    spec?: AgentScheduleSpec;
    /**
     * Fields to update.
     */
    updateMask?: string;
}
/**
 * Update agent skill request.
 */
export interface UpdateAgentSkillRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Agent ID. Accepts the canonical `agent_…` form or the `external_id:<value>` form.
     */
    agentId?: string;
    /**
     * Skill ID. Accepts the canonical `agentskill_…` form or the `external_id:<value>` form.
     */
    id?: string;
    metadata?: UpdateResourceMetadata;
    spec?: AgentSkillSpec;
    /**
     * A new body, as Markdown. 1 byte to 100 KiB. Leave it unset to keep the
     *  body as it is.
     */
    content?: string;
    /**
     * Fields of metadata and spec to update.
     */
    updateMask?: string;
}
/**
 * Update agent variation request
 */
export interface UpdateAgentVariationRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Agent ID. Accepts the canonical `agent_…` form or the `external_id:<value>` form.
     */
    agentId?: string;
    /**
     * Variation ID. Accepts the canonical `agentvar_…` form or the `external_id:<value>` form.
     */
    id?: string;
    metadata?: UpdateResourceMetadata;
    spec?: AgentVariationSpec;
    /**
     * Fields to update. Assignment lists are replaced as a whole, never merged.
     *  Select spec.assignments or spec.skill_assignments to replace/clear
     *  one list. Selecting spec replaces the entire spec (including omitted lists);
     *  * replaces all mutable fields. Element/index paths are not supported.
     *  Without a mask, infer paths from non-empty fields: non-empty assignment
     *  lists replace existing lists, while omitted/empty lists remain unchanged.
     *  To clear a list, explicitly include its path in the mask.
     */
    updateMask?: string;
}
/**
 * How the skill runs on this variation from now on. Objectives already
 *  running keep the mode they started with.
 */
export type UpdateAgentVariationSkillRequestExecution = 'SKILL_EXECUTION_UNSPECIFIED' | 'SKILL_EXECUTION_INLINE' | 'SKILL_EXECUTION_SUB_AGENT';
/**
 * Update an existing skill assignment. Only `execution` is mutable. An
 *  unassigned skill returns NotFound.
 */
export interface UpdateAgentVariationSkillRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Agent ID. Accepts the canonical `agent_…` form or the `external_id:<value>` form.
     */
    agentId?: string;
    /**
     * Variation ID. Accepts the canonical `agentvar_…` form or the `external_id:<value>` form.
     */
    variationId?: string;
    /**
     * Skill whose assignment changes. Accepts the canonical `agentskill_…` form or the `external_id:<value>` form.
     */
    skillId: string;
    /**
     * How the skill runs on this variation from now on. Objectives already
     *  running keep the mode they started with.
     */
    execution: UpdateAgentVariationSkillRequestExecution;
}
export interface UpdateMemoryEntryRequest {
    workspaceId?: string;
    /**
     * Memory layer ID. Accepts canonical memlyr_… form or external_id:<value> form.
     */
    memoryLayerId?: string;
    id?: string;
    metadata?: UpdateResourceMetadata;
    spec?: MemoryEntryUpdateSpec;
    updateMask?: string;
}
export interface UpdateMemoryLayerRequest {
    workspaceId?: string;
    /**
     * Memory layer ID. Accepts canonical memlyr_… form or external_id:<value> form.
     */
    id?: string;
    metadata?: UpdateResourceMetadata;
    spec?: MemoryLayerSpec;
    updateMask?: string;
}
/**
 * Update model request. update_mask must list leaf paths: metadata.name,
 *  metadata.external_id, metadata.labels, spec.type, spec.provider_model_id,
 *  spec.provider, spec.family, spec.max_input_tokens, spec.max_output_tokens,
 *  spec.capabilities, pricing_override.input_price_per_million_tokens,
 *  pricing_override.output_price_per_million_tokens, and
 *  pricing_override.cached_input_price_per_million_tokens. Synced models
 *  (PROVENANCE_SYNCED_FROM_PROVIDER) reject metadata.name and spec.* paths.
 *  spec price fields are never writable; price changes go through
 *  pricing_override, where a masked-but-absent field clears the override.
 *  Metadata and spec must be present when their respective paths are masked.
 */
export interface UpdateModelRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Model ID. Accepts the canonical `model_…` form or the `external_id:<value>` form.
     */
    id?: string;
    metadata?: UpdateResourceMetadata;
    /**
     * When any spec.* path is masked, send the complete spec (current values
     *  plus edits); it is validated as a whole.
     */
    spec?: ModelSpec;
    /**
     * Customer price overrides, applied per masked path.
     */
    pricingOverride?: ModelPricingOverride;
    /**
     * Fields to update. Required; leaf paths only.
     */
    updateMask?: string;
}
/**
 * UpdateResourceMetadata contains the user-provided fields for updating
 *  a workspace-scoped resource. Read-only fields (id, account_id, workspace_id, profile_id,
 *  created_at) are excluded since they are set by the server.
 */
export interface UpdateResourceMetadata {
    /**
     * Human-readable name for the resource (e.g., "Customer Support Agent", "Email Tool")
     */
    name: string;
    /**
     * External ID for the resource (e.g., a workflow ID from an external system)
     */
    externalId?: string;
    /**
     * Key-value pairs for categorization and filtering. Values are 0-63
     *  alphanumeric characters with "-", "_", or "." allowed between; keys
     *  follow the same shape and additionally accept an optional DNS-subdomain
     *  prefix (e.g. "cadenya.com/") of at most 253 characters.
     *  Examples: {"environment": "production", "team": "platform", "version": "v2"}
     */
    labels?: Record<string, string>;
}
export interface UpdateTelemetryDestinationRequest {
    /**
     * The workspace the destination belongs to.
     */
    workspaceId?: string;
    /**
     * The destination to update.
     */
    id?: string;
    metadata?: UpdateResourceMetadata;
    spec?: TelemetryDestinationSpec;
    /**
     * Fields to update.
     */
    updateMask?: string;
}
export interface UpdateToolRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Tool set ID. Accepts the canonical ts_… form or the
     *  external_id:<value> form.
     */
    toolSetId?: string;
    /**
     * Tool ID. Accepts the canonical tool_… form or the
     *  external_id:<value> form.
     */
    id?: string;
    metadata?: UpdateResourceMetadata;
    spec?: ToolSpec;
    updateMask?: string;
}
export interface UpdateToolSetRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Tool set ID. Accepts the canonical ts_… form or the
     *  external_id:<value> form.
     */
    id?: string;
    metadata?: UpdateResourceMetadata;
    spec?: ToolSetSpec;
    updateMask?: string;
}
export interface UpdateToolSetRuleRequest {
    /**
     * The workspace that owns the tool set.
     */
    workspaceId?: string;
    /**
     * The tool set the rule belongs to. Accepts the canonical id or the
     *  external_id:<value> form.
     */
    toolSetId?: string;
    /**
     * The rule to update.
     */
    id?: string;
    name?: string;
    description?: string;
    when?: string;
    actions?: ToolActions;
    disabled?: boolean;
    /**
     * Moves the rule to this zero-based place. The rules in between shift by
     *  one to make room.
     */
    position?: number;
    /**
     * Fields to update: any of `name`, `description`, `when`, `actions`,
     *  `disabled` and `position`.
     */
    updateMask?: string;
}
export interface UpdateToolSetSecretRequest {
    /**
     * The workspace that owns the tool set.
     */
    workspaceId?: string;
    /**
     * The tool set the secret belongs to. Accepts the canonical ts_… form
     *  or the external_id:<value> form.
     */
    toolSetId?: string;
    /**
     * The secret to update.
     */
    id?: string;
    metadata?: UpdateResourceMetadata;
    spec?: ToolSetSecretSpec;
    /**
     * Fields to update.
     */
    updateMask?: string;
}
/**
 * Update widget request.
 */
export interface UpdateWidgetRequest {
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Widget ID. Accepts the canonical `wgt_…` form or the `external_id:<value>` form.
     */
    id?: string;
    metadata?: UpdateResourceMetadata;
    spec?: WidgetSpec;
    /**
     * Fields to update.
     */
    updateMask?: string;
}
export interface UpdateWorkspaceRequest {
    /**
     * Workspace ID to update (path).
     */
    workspaceId?: string;
    metadata?: UpdateAccountResourceMetadata;
    spec?: WorkspaceSpec;
    /**
     * Fields to update.
     */
    updateMask?: string;
}
export interface UpdateWorkspaceSecretRequest {
    /**
     * The workspace the secret belongs to.
     */
    workspaceId?: string;
    /**
     * The secret to update.
     */
    id?: string;
    metadata?: UpdateResourceMetadata;
    spec?: WorkspaceSecretSpec;
    /**
     * Fields to update.
     */
    updateMask?: string;
}
/**
 * A handle representing a single file upload flow. Clients call CreateUpload
 *  to receive a short-lived presigned URL, PUT the file directly to object
 *  storage, then reference the upload by id when creating or updating
 *  resources that accept binary content.
 *
 *  Uploads are one-shot: once consumed by a creating or updating resource the
 *  upload transitions to UPLOAD_STATUS_CONSUMED and cannot be reused. Unused
 *  uploads expire and are garbage-collected.
 */
export interface Upload {
    metadata: ResourceMetadata;
    spec: UploadSpec;
    info: UploadInfo;
}
/**
 * Lifecycle state. Transitions PENDING → COMPLETE (storage confirms the
 *  object exists) → CONSUMED (a resource referenced this upload), or
 *  → EXPIRED (URL elapsed without a PUT).
 */
export type UploadInfoStatus = 'UPLOAD_STATUS_UNSPECIFIED' | 'UPLOAD_STATUS_PENDING' | 'UPLOAD_STATUS_COMPLETE' | 'UPLOAD_STATUS_CONSUMED' | 'UPLOAD_STATUS_EXPIRED';
export interface UploadInfo {
    /**
     * Presigned PUT URL. Short-lived. The client must PUT with the exact
     *  Content-Type declared in the spec, and the body length must match
     *  size_bytes.
     */
    uploadUrl: string;
    /**
     * Absolute time at which upload_url stops working.
     */
    uploadUrlExpiresAt?: string;
    /**
     * Lifecycle state. Transitions PENDING → COMPLETE (storage confirms the
     *  object exists) → CONSUMED (a resource referenced this upload), or
     *  → EXPIRED (URL elapsed without a PUT).
     */
    status: UploadInfoStatus;
    createdBy?: Profile;
}
export interface UploadSpec {
    /**
     * Client-supplied filename. Used for audit and display only; does not
     *  control the object's storage path.
     */
    filename: string;
    /**
     * MIME type the client will send. Baked into the presigned URL's signature
     *  — the PUT must match exactly or object storage will reject it.
     */
    contentType: string;
    /**
     * Expected size of the upload in bytes. Baked into the presigned URL as a
     *  Content-Length constraint.
     */
    sizeBytes: string;
}
export interface UserMessage {
    content: string;
}
/**
 * A tool, tool set, sub-agent, or agent pool assigned to a variation, identified only by
 *  the target resource ID. The same shape is accepted in a spec and returned
 *  on reads. Assignment junction records are an internal implementation detail.
 */
export type VariationAssignment = VariationAssignment_ToolId | VariationAssignment_ToolSetId | VariationAssignment_SubAgentId | VariationAssignment_AgentPoolId;
/**
 * How the skill runs on this variation. Unset on input means inline. Reads
 *  always return the mode in effect.
 */
export type VariationSkillAssignmentExecution = 'SKILL_EXECUTION_UNSPECIFIED' | 'SKILL_EXECUTION_INLINE' | 'SKILL_EXECUTION_SUB_AGENT';
/**
 * A skill of the variation's agent that this variation activates, and how it
 *  runs there. Identified by the skill ID; no assignment junction ID is
 *  exposed.
 */
export interface VariationSkillAssignment {
    /**
     * Accepts the canonical agentskill_… ID or external_id:<value> on input.
     *  Reads always return the canonical ID.
     */
    skillId: string;
    /**
     * How the skill runs on this variation. Unset on input means inline. Reads
     *  always return the mode in effect.
     */
    execution: VariationSkillAssignmentExecution;
}
export interface VerifyTrustedEndpointRequest {
    /**
     * The URL a tool set would send requests to, such as an MCP server URL or
     *  an OpenAPI specification URL. A bare host is also accepted. Only its host
     *  and port are checked.
     */
    url: string;
}
export type VerifyTrustedEndpointResponseResult = 'RESULT_UNSPECIFIED' | 'RESULT_TRUSTED' | 'RESULT_UNTRUSTED' | 'RESULT_TEMPLATED';
export interface VerifyTrustedEndpointResponse {
    result: VerifyTrustedEndpointResponseResult;
    /**
     * The normalized host, with a port when it is not 443, that was checked.
     *  Empty when the result is RESULT_TEMPLATED.
     */
    host: string;
    /**
     * The trusted endpoint that matched, when the result is RESULT_TRUSTED. Unset
     *  for a host Cadenya trusts for every account.
     */
    trustedEndpoint?: TrustedEndpoint;
}
/**
 * VertexConfig configures the Google Cloud project and location used by the
 *  Vertex AI backend. Both are required for service-account authentication.
 */
export interface VertexConfig {
    projectId?: string;
    location?: string;
}
export interface WebhookDelivery {
    metadata: OperationMetadata;
    /**
     * Webhook delivery details.
     */
    data: WebhookDeliveryData;
}
export type WebhookDeliveryDataStatus = 'WEBHOOK_DELIVERY_STATUS_UNSPECIFIED' | 'WEBHOOK_DELIVERY_STATUS_PENDING' | 'WEBHOOK_DELIVERY_STATUS_COMPLETED' | 'WEBHOOK_DELIVERY_STATUS_FAILED' | 'WEBHOOK_DELIVERY_STATUS_DISABLED';
/**
 * The type of objective event that triggered this webhook delivery
 */
export type WebhookDeliveryDataEventType = 'OBJECTIVE_EVENT_TYPE_UNSPECIFIED' | 'OBJECTIVE_EVENT_TYPE_USER_MESSAGE' | 'OBJECTIVE_EVENT_TYPE_TOOL_APPROVAL_REQUESTED' | 'OBJECTIVE_EVENT_TYPE_TOOL_APPROVED' | 'OBJECTIVE_EVENT_TYPE_TOOL_DENIED' | 'OBJECTIVE_EVENT_TYPE_TOOL_CALLED' | 'OBJECTIVE_EVENT_TYPE_ERROR' | 'OBJECTIVE_EVENT_TYPE_ASSISTANT_MESSAGE' | 'OBJECTIVE_EVENT_TYPE_TOOL_RESULT' | 'OBJECTIVE_EVENT_TYPE_TOOL_ERROR' | 'OBJECTIVE_EVENT_TYPE_CONTEXT_WINDOW_COMPACTED' | 'OBJECTIVE_EVENT_TYPE_MEMORY_READ' | 'OBJECTIVE_EVENT_TYPE_CANCELLED' | 'OBJECTIVE_EVENT_TYPE_SUB_AGENT_SPAWNED' | 'OBJECTIVE_EVENT_TYPE_SUB_AGENT_UPDATED' | 'OBJECTIVE_EVENT_TYPE_FINALIZED' | 'OBJECTIVE_EVENT_TYPE_NOTICE' | 'OBJECTIVE_EVENT_TYPE_TIMED_OUT' | 'OBJECTIVE_EVENT_TYPE_REASONING' | 'OBJECTIVE_EVENT_TYPE_STATE_CHANGED' | 'OBJECTIVE_EVENT_TYPE_HEARTBEAT' | 'OBJECTIVE_EVENT_TYPE_INTERRUPTED' | 'OBJECTIVE_EVENT_TYPE_ASSISTANT_MESSAGE_DELTA' | 'OBJECTIVE_EVENT_TYPE_REASONING_DELTA' | 'OBJECTIVE_EVENT_TYPE_TOOL_ELICITATION_REQUESTED' | 'OBJECTIVE_EVENT_TYPE_TOOL_ELICITATION_RESPONDED' | 'OBJECTIVE_EVENT_TYPE_TOOL_TASK_STARTED' | 'OBJECTIVE_EVENT_TYPE_TOOL_TASK_FINISHED' | 'OBJECTIVE_EVENT_TYPE_SKILL_INVOKED' | 'OBJECTIVE_EVENT_TYPE_FEEDBACK_SUBMITTED';
export interface WebhookDeliveryData {
    /**
     * Related resources
     */
    agentId: string;
    objectiveId: string;
    objectiveEventId: string;
    /**
     * Webhook delivery details
     */
    webhookUrl: string;
    webhookId: string;
    status: WebhookDeliveryDataStatus;
    attemptCount: number;
    lastAttemptAt: string;
    /**
     * Response details. The response body is not retained.
     */
    httpStatusCode: number;
    errorMessage: string;
    latencyMs: number;
    /**
     * The type of objective event that triggered this webhook delivery
     */
    eventType: WebhookDeliveryDataEventType;
    /**
     * Response headers received from the webhook endpoint
     */
    responseHeaders: Record<string, string>;
    /**
     * Content length of the response body in bytes
     */
    responseContentLength: string;
}
/**
 * WhoamiResponse describes the authenticated caller.
 */
export interface WhoamiResponse {
    /**
     * The caller's profile.
     */
    profile: Profile;
    /**
     * Metadata of the caller's default workspace: the one they chose, while
     *  they can still access it, otherwise the first workspace they can access.
     *  Unset when the caller can access no workspace.
     */
    defaultWorkspace?: AccountResourceMetadata;
}
/**
 * The current lifecycle state of the widget. Output only. Widgets are
 *  created STATE_ACTIVE; use the :archive and :unarchive actions to
 *  transition between states.
 */
export type WidgetState = 'STATE_UNSPECIFIED' | 'STATE_ACTIVE' | 'STATE_ARCHIVED';
/**
 * Widget is an embeddable chat surface bound to a single agent. Each widget
 *  owns a globally unique, immutable DNS label under the widgets domain
 *  (e.g. "k7m2xq9fp4wn.widgets.cadenya.com"): one widget = one hostname = one
 *  origin allowlist = one agent binding. Browsers talk to the widget host with
 *  session bearer tokens minted server-side via WidgetSessionService.
 */
export interface Widget {
    metadata: ResourceMetadata;
    spec: WidgetSpec;
    /**
     * Details the server derives. Output only.
     */
    info?: WidgetInfo;
    /**
     * The current lifecycle state of the widget. Output only. Widgets are
     *  created STATE_ACTIVE; use the :archive and :unarchive actions to
     *  transition between states.
     */
    state: WidgetState;
}
/**
 * WidgetInfo provides read-only server-derived data about a widget.
 */
export interface WidgetInfo {
    /**
     * The widget's DNS label — the single hostname label under the widgets
     *  domain. Server-generated at creation, globally unique, immutable, and
     *  deliberately unrelated to the widget's id.
     */
    dnsLabel: string;
    /**
     * The full hostname browsers talk to. Authoritative — clients must use this
     *  value rather than constructing the hostname themselves.
     */
    host: string;
    /**
     * The agent this widget is bound to.
     */
    agent: BareMetadata;
    createdBy?: Profile;
}
/**
 * The current lifecycle state of the session. Output only. Sessions are
 *  created STATE_ACTIVE; use :revoke to end one early.
 */
export type WidgetSessionState = 'STATE_UNSPECIFIED' | 'STATE_ACTIVE' | 'STATE_EXPIRED' | 'STATE_REVOKED' | 'STATE_EXHAUSTED';
/**
 * WidgetSession is a delegated, narrowed credential for one visitor's use of
 *  a widget, minted server-to-server by the customer's backend. The session
 *  carries all customer-asserted context — tenant, subject, labels, secrets —
 *  and every conversation (objective) created through the widget inherits it.
 *  The browser renews short-lived bearer tokens at the widget host with
 *  RenewWidgetSession, authenticated by its existing token. Renewal preserves
 *  this bounded grant and does not extend its hard expiry.
 */
export interface WidgetSession {
    metadata: OperationMetadata;
    spec: WidgetSessionSpec;
    info?: WidgetSessionInfo;
    /**
     * The current lifecycle state of the session. Output only. Sessions are
     *  created STATE_ACTIVE; use :revoke to end one early.
     */
    state: WidgetSessionState;
    /**
     * The secrets attached to the session: each one's name, how far it is passed
     *  on, and its URL when it is remote. Values are write-only: provided at
     *  creation, encrypted at rest, and interpolated into tool-call headers
     *  server-side — never returned by any API.
     */
    secrets: Array<WidgetSession_Secret>;
    /**
     * Present only on creation. The same envelope is returned by
     *  RenewWidgetSession on the widget host. Omitted on reads, lists, and revocation.
     *  Existing spec.token/spec.token_expires_at and info.host remain populated
     *  on creation for v1 compatibility and agree with these credentials.
     */
    credentials?: WidgetSessionCredentials;
}
/**
 * WidgetSessionCredentials is the only credential envelope the customer's
 *  backend forwards to the browser. Never log or persist its token. Responses
 *  containing credentials use Cache-Control: no-store. Both initial and later
 *  issuance use the same schema; no refresh token or management key is included.
 */
export interface WidgetSessionCredentials {
    /**
     * Canonical wsess_ identifier. Ordinary renewal cannot change the session.
     */
    sessionId: string;
    /**
     * Authoritative hostname, without a scheme or path. Use HTTPS with this
     *  host; never construct it or accept a host change during renewal.
     */
    host: string;
    /**
     * Short-lived bearer credential for the widget host only.
     */
    token: string;
    /**
     * Exact token expiry, at most 15 minutes after issuance and never later
     *  than session_expires_at. Equals JWT exp without the 60-second validation
     *  tolerance added. Renew proactively before this timestamp.
     */
    tokenExpiresAt: string;
    /**
     * Immutable hard session expiry. Issuance never extends this deadline.
     */
    sessionExpiresAt: string;
}
/**
 * WidgetSessionInfo provides read-only server-derived data about a session.
 */
export interface WidgetSessionInfo {
    /**
     * The widget this session belongs to.
     */
    widget: BareMetadata;
    /**
     * The agent serving this session. Copied from the widget at mint and
     *  immutable for the session's lifetime — re-pointing the widget's agent
     *  affects new sessions only.
     */
    agent: BareMetadata;
    /**
     * The resolved tenant record, when a tenant was asserted at mint.
     */
    tenant?: TenantReference;
    /**
     * The resolved subject record, when a subject was asserted at mint.
     */
    subject?: SubjectReference;
    /**
     * The widget hostname this session's tokens are bound to. Authoritative —
     *  clients must use this value rather than constructing the hostname.
     */
    host: string;
    /**
     * Number of conversation messages created through this session, counted
     *  against the session's message cap.
     */
    messageCount: number;
    /**
     * When the session last created a conversation, sent a message, or
     *  received a newly issued token.
     */
    lastActiveAt?: string;
}
/**
 * Whether the sub-agents a conversation starts receive the session's
 *  pinned_parameters. Unset means none do, so a sub-agent's tool calls are
 *  not held to the pinned values. Flows to every objective the session
 *  creates, as CreateObjectiveRequest.sub_agent_inheritance.
 */
export type WidgetSessionSpecSubAgentInheritance = 'SUB_AGENT_INHERITANCE_NONE' | 'SUB_AGENT_INHERITANCE_DIRECT' | 'SUB_AGENT_INHERITANCE_ALL';
/**
 * WidgetSessionSpec is the configuration of a session, fixed at mint.
 */
export interface WidgetSessionSpec {
    /**
     * Widget this session is minted against. Accepts the canonical `wgt_…` form
     *  or the `external_id:<value>` form.
     */
    widgetId: string;
    /**
     * Required tenant assertion — the customer's organization identifier.
     *  Upserts the tenant record in the workspace. Every conversation created
     *  through this session inherits the tenant and subject identity.
     */
    tenant: TenantAssertion;
    /**
     * Required subject assertion — the visitor's ID within the tenant.
     *  Sessions with the same tenant and subject share conversation history on
     *  the same widget and agent, subject to the current session's permissions.
     *  A static ID deliberately shares that history; use a distinct ID per
     *  visitor when their conversations should be separate.
     */
    subject: SubjectAssertion;
    /**
     * Hard session expiry. Tokens never outlive it; after it passes the session
     *  transitions to STATE_EXPIRED. Defaults to a server-chosen horizon when
     *  unset.
     */
    expiresAt?: string;
    /**
     * Legacy creation-only alias of credentials.token; omitted on reads.
     *  Supported throughout v1. New clients should consume credentials.
     *  The browser obtains replacements with RenewWidgetSession at the widget host.
     */
    token: string;
    /**
     * Legacy creation-only alias of credentials.token_expires_at, supported
     *  throughout v1. Distinct from expires_at, which bounds the session itself.
     */
    tokenExpiresAt?: string;
    /**
     * Parameters forced onto tool calls made by this session's conversations.
     *  A pinned parameter is removed from the tool schema the LLM sees, and its
     *  value is always overwritten server-side with the pinned value — so the
     *  model cannot be tricked into calling a tool with a different id than the
     *  one the session was minted for (e.g. pin "workspaceId" for an OpenAPI
     *  tool with a /workspaces/{workspaceId} path). Flows to every objective
     *  the session creates. See ToolRule for binding pinned keys to nested or
     *  differently named parameters.
     */
    pinnedParameters?: Record<string, string>;
    /**
     * Whether the sub-agents a conversation starts receive the session's
     *  pinned_parameters. Unset means none do, so a sub-agent's tool calls are
     *  not held to the pinned values. Flows to every objective the session
     *  creates, as CreateObjectiveRequest.sub_agent_inheritance.
     */
    subAgentInheritance?: WidgetSessionSpecSubAgentInheritance;
}
/**
 * How far this secret travels down the sub-agent tree of each
 *  conversation the session creates.
 */
export type WidgetSessionSecretSubAgentInheritance = 'SUB_AGENT_INHERITANCE_NONE' | 'SUB_AGENT_INHERITANCE_DIRECT' | 'SUB_AGENT_INHERITANCE_ALL';
/**
 * Secret is the echo of a secret attached to the session: its name, how far
 *  it is passed on, and its URL when it is remote. Values are never returned.
 */
export interface WidgetSession_Secret {
    name: string;
    /**
     * How far this secret travels down the sub-agent tree of each
     *  conversation the session creates.
     */
    subAgentInheritance?: WidgetSessionSecretSubAgentInheritance;
    /**
     * Set when the secret is fetched from a URL. Its value is never returned.
     */
    remote?: RemoteSecretSource;
}
/**
 * WidgetSpec is the user-provided configuration for a widget.
 */
export interface WidgetSpec {
    /**
     * Agent this widget is bound to. Accepts the canonical `agent_…` form or the
     *  `external_id:<value>` form. Sessions copy the agent at mint: re-pointing a
     *  widget's agent affects new sessions only.
     */
    agentId: string;
    /**
     * Optional explicit variation pin. Must belong to the widget's agent. When
     *  set, every objective created through the widget runs this variation —
     *  bypassing the agent's variation_selection_mode (staged rollout: pin in
     *  production, follow in staging, promote by clearing). When unset, the
     *  agent's selection mode chooses per conversation.
     */
    variationId?: string;
    /**
     * Web origins allowed to embed and use this widget, enforced at the edge on
     *  every browser request. Exact origins only (scheme + host + optional
     *  port), no paths, no wildcard subdomains.
     */
    originAllowlist?: Array<string>;
}
/**
 * Lifecycle status of the workspace. Archived workspaces reject all
 *  requests scoped to them. Server-populated.
 */
export type WorkspaceStatus = 'STATUS_ENABLED' | 'STATUS_DISABLED' | 'STATUS_ARCHIVED';
export interface Workspace {
    metadata: AccountResourceMetadata;
    spec: WorkspaceSpec;
    /**
     * Lifecycle status of the workspace. Archived workspaces reject all
     *  requests scoped to them. Server-populated.
     */
    status: WorkspaceStatus;
    /**
     * The workspace information
     */
    info?: WorkspaceInfo;
    /**
     * When a temporary workspace is permanently deleted unless claimed. Unset
     *  for every other workspace, and once a temporary workspace is claimed.
     */
    expiresAt?: string;
}
/**
 * WorkspaceInfo returns counts
 */
export interface WorkspaceInfo {
    totalAvailableTools: number;
    totalMemoryEntries: number;
    totalAgents: number;
    totalAgentVariations: number;
}
/**
 * A member of a workspace: the profile granted access plus the actor row that
 *  links it to the workspace. Returned by member list/add operations.
 */
export interface WorkspaceMember {
    /**
     * The account profile that has access to the workspace.
     */
    profileId: string;
    /**
     * The actor row linking the profile to the workspace (the junction record).
     */
    actorId: string;
    /**
     * Display name of the member's profile.
     */
    name: string;
    /**
     * Email address of the member's profile.
     */
    email: string;
    /**
     * When the member was added to the workspace.
     */
    addedAt?: string;
}
export interface WorkspaceSecret {
    metadata: ResourceMetadata;
    spec: WorkspaceSecretSpec;
    /**
     * Workspace secret information
     */
    info?: WorkspaceSecretInfo;
}
export interface WorkspaceSecretInfo {
    lastUsedAt?: string;
    createdBy?: Profile;
}
export interface WorkspaceSecretSpec {
    /**
     * The secret value. It is write-only: no read returns it, and a revision
     *  snapshot never holds it. Set this or `remote`, not both; on create one of
     *  them is required. On update, a non-empty value replaces the stored value
     *  or the remote source, and an empty value keeps the current source.
     */
    value?: string;
    /**
     * Fetch the value from an endpoint you host each time a template needs it,
     *  instead of storing it. Cadenya POSTs a signed RemoteSecretRequest to the
     *  URL and uses the value in the RemoteSecretResponse. Set this or `value`,
     *  not both. Setting it on an update erases the stored value. Reads return
     *  it.
     */
    remote?: RemoteSecretSource;
}
export interface WorkspaceSpec {
    description?: string;
}
/**
 * The webhook data payload with flat top-level keys for agent, variation, objective, and event.
 */
export interface ObjectiveEventWebhookDataData {
    agent: ResourceMetadata;
    agentVariation: ResourceMetadata;
    objective: OperationMetadata;
    objectiveEvent: ObjectiveEvent;
    /**
     * The objective that spawned this one as a sub-agent. Absent when the objective was not started by another objective.
     */
    parentObjective?: OperationMetadata;
    /**
     * The top-level objective this one descends from. Equal to parentObjective for a sub-agent started directly by a top-level objective. Absent when the objective is itself top-level.
     */
    rootObjective?: OperationMetadata;
}
/**
 * The envelope for an objective event webhook delivery. Contains timestamp, event type, and the webhook data payload.
 */
export interface ObjectiveEventWebhookData {
    /**
     * The event type, prefixed with objective_event. (e.g., objective_event.tool_result)
     */
    type: string;
    timestamp: string;
    /**
     * The webhook data payload with flat top-level keys for agent, variation, objective, and event.
     */
    data: ObjectiveEventWebhookDataData;
}
/**
 * RemoteSecretRequest is the JSON body Cadenya POSTs to a remote secret's
 *  URL. The request carries a bearer JWT signed with the account's signing
 *  key; its `body_sha256` claim is the SHA-256 of this body as sent. Fields
 *  may be added over time: ignore the ones you do not know.
 */
export type RemoteSecretRequest = RemoteSecretRequest_Objective | RemoteSecretRequest_ToolSet | RemoteSecretRequest_TelemetryDestination;
/**
 * Secret identifies the secret being resolved.
 */
export interface RemoteSecretRequest_Secret {
    /**
     * The name templates reference, as in {{ secrets.KEY }}. Upper case.
     */
    key: string;
}
/**
 * The secret is being resolved for a tool set inside an objective.
 */
export interface RemoteSecretRequest_ObjectiveContext {
    /**
     * The objective.
     */
    metadata: OperationMetadata;
    /**
     * The objective's tenant. Unset when the objective has no tenant.
     */
    tenant?: ResourceMetadata;
    /**
     * The objective's subject. Unset when the objective has no subject.
     */
    subject?: ResourceMetadata;
    /**
     * The tool set the secret is resolved for.
     */
    toolSet: ResourceMetadata;
    /**
     * The tool being called. Unset when the secret is resolved for the tool
     *  set as a whole, such as loading its tools or fetching a skill file
     *  during an objective.
     */
    tool?: ResourceMetadata;
}
/**
 * The secret is being resolved for a tool set outside any objective, such
 *  as a tool sync, a preview, or validation on create or update.
 */
export interface RemoteSecretRequest_ToolSetContext {
    /**
     * The tool set. `id` is empty while a tool set is validated on create,
     *  and while an unsaved draft is previewed.
     */
    metadata: ResourceMetadata;
}
/**
 * The secret is being resolved for a telemetry destination: a header sent
 *  with an export of objective traces to it.
 */
export interface RemoteSecretRequest_TelemetryDestinationContext {
    /**
     * The telemetry destination.
     */
    metadata: ResourceMetadata;
}
/**
 * RemoteSecretResponse is the JSON body your endpoint returns with HTTP 200.
 *  Unknown fields are ignored. The body may be at most 64 KiB.
 */
export interface RemoteSecretResponse {
    /**
     * The secret value.
     */
    value: string;
    /**
     * How long Cadenya may keep the value, in seconds. Unset or 0 means the
     *  value is used once and not kept. Values above 86400 (24 hours) are
     *  treated as 86400.
     */
    cacheTtl?: number;
}
export interface VariationAssignment_ToolId {
    type: 'toolId';
    /**
     * Canonical tool ID.
     */
    toolId: string;
}
export interface VariationAssignment_ToolSetId {
    type: 'toolSetId';
    /**
     * Canonical tool set ID.
     */
    toolSetId: string;
}
export interface VariationAssignment_SubAgentId {
    type: 'subAgentId';
    /**
     * Canonical sub-agent ID.
     */
    subAgentId: string;
}
export interface VariationAssignment_AgentPoolId {
    type: 'agentPoolId';
    /**
     * Canonical agent pool ID. Attaches the pool as a single callable target.
     */
    agentPoolId: string;
}
export interface NotificationDestination_Email {
    type: 'email';
    /**
     * Sends an email.
     */
    email: EmailNotificationDestination;
}
export interface ObjectiveToolCallResult_ContentBlock_Text {
    type: 'text';
    text: ObjectiveToolCallResult_TextBlock;
}
export interface ObjectiveToolCallResult_ContentBlock_Image {
    type: 'image';
    image: ObjectiveToolCallResult_ImageBlock;
}
export interface ObjectiveToolCallResult_ContentBlock_Audio {
    type: 'audio';
    audio: ObjectiveToolCallResult_AudioBlock;
}
export interface RemoteSecretRequest_Objective {
    type: 'objective';
    objective: RemoteSecretRequest_ObjectiveContext;
    /**
     * The secret being resolved.
     */
    secret: RemoteSecretRequest_Secret;
    /**
     * True when Cadenya is checking configuration that has not been saved:
     *  validating a tool set on create or update, or previewing an unsaved
     *  draft. Return a working value anyway, because Cadenya uses it to connect
     *  to your tool server. Use the flag for logging, or to issue a
     *  shorter-lived credential.
     */
    validating: boolean;
}
export interface RemoteSecretRequest_ToolSet {
    type: 'toolSet';
    toolSet: RemoteSecretRequest_ToolSetContext;
    /**
     * The secret being resolved.
     */
    secret: RemoteSecretRequest_Secret;
    /**
     * True when Cadenya is checking configuration that has not been saved:
     *  validating a tool set on create or update, or previewing an unsaved
     *  draft. Return a working value anyway, because Cadenya uses it to connect
     *  to your tool server. Use the flag for logging, or to issue a
     *  shorter-lived credential.
     */
    validating: boolean;
}
export interface RemoteSecretRequest_TelemetryDestination {
    type: 'telemetryDestination';
    telemetryDestination: RemoteSecretRequest_TelemetryDestinationContext;
    /**
     * The secret being resolved.
     */
    secret: RemoteSecretRequest_Secret;
    /**
     * True when Cadenya is checking configuration that has not been saved:
     *  validating a tool set on create or update, or previewing an unsaved
     *  draft. Return a working value anyway, because Cadenya uses it to connect
     *  to your tool server. Use the flag for logging, or to issue a
     *  shorter-lived credential.
     */
    validating: boolean;
}
export interface ToolSetEventData_SyncStarted {
    type: 'syncStarted';
    syncStarted: SyncStarted;
}
export interface ToolSetEventData_SyncCompleted {
    type: 'syncCompleted';
    syncCompleted: SyncCompleted;
}
export interface ToolSetEventData_SyncFailed {
    type: 'syncFailed';
    syncFailed: SyncFailed;
}
export interface ToolSetEventData_SyncDisabled {
    type: 'syncDisabled';
    syncDisabled: SyncDisabled;
}
export interface ToolSetAdapter_McpVariant {
    type: 'mcp';
    mcp: ToolSetAdapter_MCP;
}
export interface ToolSetAdapter_HttpVariant {
    type: 'http';
    http: ToolSetAdapter_HTTP;
}
export interface ToolSetAdapter_OpenapiVariant {
    type: 'openapi';
    openapi: ToolSetAdapter_OpenAPI;
}
export interface ToolSetAdapter_BareVariant {
    type: 'bare';
    bare: ToolSetAdapter_Bare;
}
export interface ToolSetAdapter_StringMatcher_Exact {
    type: 'exact';
    exact: string;
    caseSensitive?: boolean;
}
export interface ToolSetAdapter_StringMatcher_StartsWith {
    type: 'startsWith';
    startsWith: string;
    caseSensitive?: boolean;
}
export interface ToolSetAdapter_StringMatcher_EndsWith {
    type: 'endsWith';
    endsWith: string;
    caseSensitive?: boolean;
}
export interface ToolSetAdapter_StringMatcher_Contains {
    type: 'contains';
    contains: string;
    caseSensitive?: boolean;
}
export interface ToolSetAdapter_StringMatcher_Regex {
    type: 'regex';
    regex: string;
    caseSensitive?: boolean;
}
export interface ToolSetAdapter_ApprovalRequirementFilter_Always {
    type: 'always';
    always: boolean;
}
export interface ToolSetAdapter_ApprovalRequirementFilter_Only {
    type: 'only';
    only: ToolSetAdapter_ToolFilter;
}
export interface ToolSetAdapter_OpenAPI_Url {
    type: 'url';
    /**
     * URL to fetch the OpenAPI spec from. Synced automatically every hour.
     */
    url: string;
    /**
     * Headers sent when fetching the spec from a URL and when dispatching tool calls.
     */
    headers?: Record<string, string>;
    includeTools?: ToolSetAdapter_ToolFilter;
    excludeTools?: ToolSetAdapter_ToolFilter;
    toolApprovals?: ToolSetAdapter_ApprovalRequirementFilter;
    /**
     * Base URL for dispatching tool calls. If set, overrides the server
     *  resolved from the spec's servers array.
     *
     *  May be templated with the same two reference forms the HTTP adapter's
     *  base_url accepts:
     *
     *    ${SECRET_NAME}                 a workspace or tool set secret
     *    {{ pinned_parameters.<key> }}  the objective's pinned parameters
     *
     *  A spec written against a single host can therefore be dispatched to a
     *  per-tenant one, e.g. https://{{ pinned_parameters.tenant }}.example.com,
     *  without cloning the tool set per customer. Validated as an absolute
     *  http(s) URL after references are resolved rather than as a literal URI.
     */
    baseUrl?: string;
    /**
     * Name of the server entry in the spec's servers array (OpenAPI 3.2
     *  server.name field). Used to select which server URL to dispatch to
     *  when base_url is not set. If unset, the first server is used.
     *  Ignored when base_url is set.
     */
    serverName?: string;
}
export interface ToolSetAdapter_OpenAPI_UploadId {
    type: 'uploadId';
    /**
     * ID of a COMPLETE Upload containing the OpenAPI spec document.
     */
    uploadId: string;
    /**
     * Headers sent when fetching the spec from a URL and when dispatching tool calls.
     */
    headers?: Record<string, string>;
    includeTools?: ToolSetAdapter_ToolFilter;
    excludeTools?: ToolSetAdapter_ToolFilter;
    toolApprovals?: ToolSetAdapter_ApprovalRequirementFilter;
    /**
     * Base URL for dispatching tool calls. If set, overrides the server
     *  resolved from the spec's servers array.
     *
     *  May be templated with the same two reference forms the HTTP adapter's
     *  base_url accepts:
     *
     *    ${SECRET_NAME}                 a workspace or tool set secret
     *    {{ pinned_parameters.<key> }}  the objective's pinned parameters
     *
     *  A spec written against a single host can therefore be dispatched to a
     *  per-tenant one, e.g. https://{{ pinned_parameters.tenant }}.example.com,
     *  without cloning the tool set per customer. Validated as an absolute
     *  http(s) URL after references are resolved rather than as a literal URI.
     */
    baseUrl?: string;
    /**
     * Name of the server entry in the spec's servers array (OpenAPI 3.2
     *  server.name field). Used to select which server URL to dispatch to
     *  when base_url is not set. If unset, the first server is used.
     *  Ignored when base_url is set.
     */
    serverName?: string;
}
export interface ToolParameterAction_RemoveVariant {
    type: 'remove';
    remove: ToolParameterAction_Remove;
}
export interface ToolParameterAction_SetVariant {
    type: 'set';
    set: ToolParameterAction_Set;
}
export interface ToolParameterAction_PinVariant {
    type: 'pin';
    pin: ToolParameterAction_Pin;
}
export interface ToolResultAction_TransformVariant {
    type: 'transform';
    transform: ToolResultAction_Transform;
}
export interface ToolEffective_Source_Rule {
    type: 'rule';
    rule: Source_Rule;
}
export interface ToolEffective_Source_Tool {
    type: 'tool';
    tool: Source_Tool;
}
export interface ToolSpec_Config_Http {
    type: 'http';
    http: Config_HTTP;
}
export interface ToolSpec_Config_Mcp {
    type: 'mcp';
    mcp: Config_MCP;
}
export interface ToolSpec_Config_Openapi {
    type: 'openapi';
    openapi: Config_OpenAPI;
}
export interface ToolSpec_Config_Bare {
    type: 'bare';
    bare: Config_Bare;
}
export interface ObjectiveEventData_UserMessage {
    type: 'userMessage';
    userMessage: UserMessage;
}
export interface ObjectiveEventData_ToolApprovalRequested {
    type: 'toolApprovalRequested';
    toolApprovalRequested: ToolApprovalRequested;
}
export interface ObjectiveEventData_ToolApproved {
    type: 'toolApproved';
    toolApproved: ToolApproved;
}
export interface ObjectiveEventData_ToolDenied {
    type: 'toolDenied';
    toolDenied: ToolDenied;
}
export interface ObjectiveEventData_ToolCalled {
    type: 'toolCalled';
    toolCalled: ToolCalled;
}
export interface ObjectiveEventData_Error {
    type: 'error';
    error: ObjectiveError;
}
export interface ObjectiveEventData_AssistantMessage {
    type: 'assistantMessage';
    assistantMessage: AssistantMessage;
}
export interface ObjectiveEventData_ToolResult {
    type: 'toolResult';
    toolResult: ToolResult;
}
export interface ObjectiveEventData_ToolError {
    type: 'toolError';
    toolError: ToolError;
}
export interface ObjectiveEventData_ContextWindowCompacted {
    type: 'contextWindowCompacted';
    contextWindowCompacted: ContextWindowCompacted;
}
export interface ObjectiveEventData_MemoryRead {
    type: 'memoryRead';
    memoryRead: MemoryRead;
}
export interface ObjectiveEventData_Cancelled {
    type: 'cancelled';
    cancelled: ObjectiveCancelled;
}
export interface ObjectiveEventData_SubAgentSpawned {
    type: 'subAgentSpawned';
    subAgentSpawned: SubAgentSpawned;
}
export interface ObjectiveEventData_SubAgentUpdated {
    type: 'subAgentUpdated';
    subAgentUpdated: SubAgentUpdated;
}
export interface ObjectiveEventData_Finalized {
    type: 'finalized';
    finalized: ObjectiveFinalized;
}
export interface ObjectiveEventData_Notice {
    type: 'notice';
    notice: Notice;
}
export interface ObjectiveEventData_TimedOut {
    type: 'timedOut';
    timedOut: ObjectiveTimedOut;
}
export interface ObjectiveEventData_Reasoning {
    type: 'reasoning';
    reasoning: Reasoning;
}
export interface ObjectiveEventData_StateChanged {
    type: 'stateChanged';
    stateChanged: ObjectiveStateChanged;
}
export interface ObjectiveEventData_Heartbeat {
    type: 'heartbeat';
    heartbeat: ObjectiveHeartbeat;
}
export interface ObjectiveEventData_Interrupted {
    type: 'interrupted';
    interrupted: ObjectiveInterrupted;
}
export interface ObjectiveEventData_AssistantMessageDelta {
    type: 'assistantMessageDelta';
    assistantMessageDelta: AssistantMessageDelta;
}
export interface ObjectiveEventData_ReasoningDelta {
    type: 'reasoningDelta';
    reasoningDelta: ReasoningDelta;
}
export interface ObjectiveEventData_ToolElicitationRequested {
    type: 'toolElicitationRequested';
    toolElicitationRequested: ToolElicitationRequested;
}
export interface ObjectiveEventData_ToolElicitationResponded {
    type: 'toolElicitationResponded';
    toolElicitationResponded: ToolElicitationResponded;
}
export interface ObjectiveEventData_ToolTaskStarted {
    type: 'toolTaskStarted';
    toolTaskStarted: ToolTaskStarted;
}
export interface ObjectiveEventData_ToolTaskFinished {
    type: 'toolTaskFinished';
    toolTaskFinished: ToolTaskFinished;
}
export interface ObjectiveEventData_SkillInvoked {
    type: 'skillInvoked';
    skillInvoked: SkillInvoked;
}
export interface ObjectiveEventData_FeedbackSubmitted {
    type: 'feedbackSubmitted';
    feedbackSubmitted: FeedbackSubmitted;
}
export interface CallableTool_Tool {
    type: 'tool';
    tool: ResourceMetadata;
    /**
     * Whether the tool is a client tool: one the caller defined when creating
     *  the objective and executes itself, reporting each result with
     *  SetToolCallContent.
     */
    clientTool?: boolean;
}
export interface CallableTool_Agent {
    type: 'agent';
    agent: ResourceMetadata;
    /**
     * Whether the tool is a client tool: one the caller defined when creating
     *  the objective and executes itself, reporting each result with
     *  SetToolCallContent.
     */
    clientTool?: boolean;
}
export interface CallableTool_CadenyaProvidedTool {
    type: 'cadenyaProvidedTool';
    cadenyaProvidedTool: ResourceMetadata;
    /**
     * Whether the tool is a client tool: one the caller defined when creating
     *  the objective and executes itself, reporting each result with
     *  SetToolCallContent.
     */
    clientTool?: boolean;
}
export interface CallableTool_AgentPool {
    type: 'agentPool';
    /**
     * Agent pool responsible for routing this call to a member agent.
     */
    agentPool: ResourceMetadata;
    /**
     * Whether the tool is a client tool: one the caller defined when creating
     *  the objective and executes itself, reporting each result with
     *  SetToolCallContent.
     */
    clientTool?: boolean;
}
export interface MemoryEntryCreateSpec_Content {
    type: 'content';
    /**
     * Inline content, written directly into the entry.
     */
    content: string;
    /**
     * See MemoryEntrySpec.key for the full rule set. Same constraints apply
     *  here.
     */
    key: string;
    description?: string;
}
export interface MemoryEntryCreateSpec_UploadId {
    type: 'uploadId';
    /**
     * ID of a COMPLETE Upload. The server reads the object from storage,
     *  copies its bytes into the entry, and marks the upload consumed.
     */
    uploadId: string;
    /**
     * See MemoryEntrySpec.key for the full rule set. Same constraints apply
     *  here.
     */
    key: string;
    description?: string;
}
export interface ObjectiveQueuedActionData_UserMessage {
    type: 'userMessage';
    /**
     * A user message appended to the conversation before the next assistant turn.
     */
    userMessage: QueuedUserMessage;
}
export interface ObjectiveQueuedActionData_Compaction {
    type: 'compaction';
    /**
     * A compaction of the conversation run before the next assistant turn.
     */
    compaction: QueuedCompaction;
}
export interface ObjectiveQueuedActionData_SubAgentUpdated {
    type: 'subAgentUpdated';
    /**
     * A sub-agent stopped running; the parent reads the notice before its next
     *  assistant turn.
     */
    subAgentUpdated: SubAgentUpdated;
}
export interface ContinueObjectiveResponse_Event {
    type: 'event';
    /**
     * The user message event, when the objective was waiting and the message was sent immediately.
     */
    event: ObjectiveEvent;
}
export interface ContinueObjectiveResponse_QueuedAction {
    type: 'queuedAction';
    /**
     * The queued action, when the agent loop was busy and the message was queued.
     */
    queuedAction: ObjectiveQueuedAction;
}
export interface SetToolCallContentRequest_ContentBlock_Text {
    type: 'text';
    text: SetToolCallContentRequest_TextBlock;
}
export interface SetToolCallContentRequest_ContentBlock_Image {
    type: 'image';
    image: SetToolCallContentRequest_ImageBlock;
}
export interface SetToolCallContentRequest_ContentBlock_Audio {
    type: 'audio';
    audio: SetToolCallContentRequest_AudioBlock;
}
/**
 * How the skill runs when the model invokes it.
 */
export type ObjectiveSkillSnapshotAgentSkillExecution = 'SKILL_EXECUTION_UNSPECIFIED' | 'SKILL_EXECUTION_INLINE' | 'SKILL_EXECUTION_SUB_AGENT';
export interface ObjectiveSkillSnapshot_AgentSkill {
    type: 'agentSkill';
    agentSkill: AgentSkillSource;
    /**
     * The key the model passes to the skill tool. Unique within the objective.
     */
    key: string;
    /**
     * What the skill does and when to use it, as listed in the system prompt.
     */
    description: string;
    /**
     * How the skill runs when the model invokes it.
     */
    execution: ObjectiveSkillSnapshotAgentSkillExecution;
    /**
     * SHA-256 digest of the body, in the form "sha256:<hex>".
     */
    contentDigest: string;
    /**
     * Size of the body in bytes.
     */
    sizeBytes: string;
}
/**
 * How the skill runs when the model invokes it.
 */
export type ObjectiveSkillSnapshotToolSetSkillExecution = 'SKILL_EXECUTION_UNSPECIFIED' | 'SKILL_EXECUTION_INLINE' | 'SKILL_EXECUTION_SUB_AGENT';
export interface ObjectiveSkillSnapshot_ToolSetSkill {
    type: 'toolSetSkill';
    toolSetSkill: ToolSetSkillSource;
    /**
     * The key the model passes to the skill tool. Unique within the objective.
     */
    key: string;
    /**
     * What the skill does and when to use it, as listed in the system prompt.
     */
    description: string;
    /**
     * How the skill runs when the model invokes it.
     */
    execution: ObjectiveSkillSnapshotToolSetSkillExecution;
    /**
     * SHA-256 digest of the body, in the form "sha256:<hex>".
     */
    contentDigest: string;
    /**
     * Size of the body in bytes.
     */
    sizeBytes: string;
}
export interface AddAgentVariationAssignmentRequest_ToolId {
    type: 'toolId';
    toolId: string;
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Agent ID. Accepts the canonical `agent_…` form or the `external_id:<value>` form.
     */
    agentId?: string;
    /**
     * Variation ID. Accepts the canonical `agentvar_…` form or the `external_id:<value>` form.
     */
    variationId?: string;
}
export interface AddAgentVariationAssignmentRequest_ToolSetId {
    type: 'toolSetId';
    toolSetId: string;
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Agent ID. Accepts the canonical `agent_…` form or the `external_id:<value>` form.
     */
    agentId?: string;
    /**
     * Variation ID. Accepts the canonical `agentvar_…` form or the `external_id:<value>` form.
     */
    variationId?: string;
}
export interface AddAgentVariationAssignmentRequest_SubAgentId {
    type: 'subAgentId';
    subAgentId: string;
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Agent ID. Accepts the canonical `agent_…` form or the `external_id:<value>` form.
     */
    agentId?: string;
    /**
     * Variation ID. Accepts the canonical `agentvar_…` form or the `external_id:<value>` form.
     */
    variationId?: string;
}
export interface AddAgentVariationAssignmentRequest_AgentPoolId {
    type: 'agentPoolId';
    /**
     * Canonical agent pool ID in the variation's workspace.
     */
    agentPoolId: string;
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Agent ID. Accepts the canonical `agent_…` form or the `external_id:<value>` form.
     */
    agentId?: string;
    /**
     * Variation ID. Accepts the canonical `agentvar_…` form or the `external_id:<value>` form.
     */
    variationId?: string;
}
export interface RemoveAgentVariationAssignmentRequest_ToolId {
    type: 'toolId';
    toolId: string;
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Agent ID. Accepts the canonical `agent_…` form or the `external_id:<value>` form.
     */
    agentId?: string;
    /**
     * Variation ID. Accepts the canonical `agentvar_…` form or the `external_id:<value>` form.
     */
    variationId?: string;
}
export interface RemoveAgentVariationAssignmentRequest_ToolSetId {
    type: 'toolSetId';
    toolSetId: string;
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Agent ID. Accepts the canonical `agent_…` form or the `external_id:<value>` form.
     */
    agentId?: string;
    /**
     * Variation ID. Accepts the canonical `agentvar_…` form or the `external_id:<value>` form.
     */
    variationId?: string;
}
export interface RemoveAgentVariationAssignmentRequest_SubAgentId {
    type: 'subAgentId';
    subAgentId: string;
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Agent ID. Accepts the canonical `agent_…` form or the `external_id:<value>` form.
     */
    agentId?: string;
    /**
     * Variation ID. Accepts the canonical `agentvar_…` form or the `external_id:<value>` form.
     */
    variationId?: string;
}
export interface RemoveAgentVariationAssignmentRequest_AgentPoolId {
    type: 'agentPoolId';
    /**
     * Canonical agent pool ID in the variation's workspace.
     */
    agentPoolId: string;
    /**
     * Workspace ID.
     */
    workspaceId?: string;
    /**
     * Agent ID. Accepts the canonical `agent_…` form or the `external_id:<value>` form.
     */
    agentId?: string;
    /**
     * Variation ID. Accepts the canonical `agentvar_…` form or the `external_id:<value>` form.
     */
    variationId?: string;
}
export interface AIProviderCredential_ApiKey {
    type: 'apiKey';
    /**
     * Single API key (OpenRouter, OpenAI, Anthropic, Gemini, and most others).
     */
    apiKey: CredentialAPIKey;
}
export interface AIProviderCredential_Headers {
    type: 'headers';
    /**
     * Arbitrary auth headers, for generic endpoints that authenticate with a
     *  custom header rather than a bearer key (pairs with the OpenAI-compatible
     *  provider).
     */
    headers: CredentialHeaders;
}
export interface AIProviderCredential_GoogleServiceAccount {
    type: 'googleServiceAccount';
    /**
     * Google service-account JSON for Vertex AI. The server accepts only the
     *  service_account credential type and never writes the JSON to plaintext
     *  storage.
     */
    googleServiceAccount: CredentialGoogleServiceAccount;
}
export interface AIProviderCredential_AwsAccessKey {
    type: 'awsAccessKey';
    /**
     * AWS access credentials for Bedrock SigV4 authentication.
     */
    awsAccessKey: CredentialAWSAccessKey;
}
export interface AIProviderConfig_Openrouter {
    type: 'openrouter';
    openrouter: OpenRouterConfig;
}
export interface AIProviderConfig_Openai {
    type: 'openai';
    openai: OpenAIConfig;
}
export interface AIProviderConfig_OpenaiCompatible {
    type: 'openaiCompatible';
    openaiCompatible: OpenAICompatibleConfig;
}
export interface AIProviderConfig_Vertex {
    type: 'vertex';
    vertex: VertexConfig;
}
export interface AIProviderConfig_Bedrock {
    type: 'bedrock';
    bedrock: BedrockConfig;
}
export interface ModelSpec_Capability_Temperature {
    type: 'temperature';
    temperature: Capability_Temperature;
}
export interface ModelSpec_Capability_TopP {
    type: 'topP';
    topP: Capability_TopP;
}
export interface ModelSpec_Capability_TopK {
    type: 'topK';
    topK: Capability_TopK;
}
export interface ModelSpec_Capability_StopSequences {
    type: 'stopSequences';
    stopSequences: Capability_StopSequences;
}
export interface ModelSpec_Capability_MaxOutputTokens {
    type: 'maxOutputTokens';
    maxOutputTokens: Capability_MaxOutputTokens;
}
export interface ModelSpec_Capability_Reasoning {
    type: 'reasoning';
    reasoning: Capability_Reasoning;
}
export interface ModelSpec_Capability_Caching {
    type: 'caching';
    caching: Capability_Caching;
}
export interface ModelSpec_Capability_Streaming {
    type: 'streaming';
    streaming: Capability_Streaming;
}
export interface ModelSpec_Capability_MidConversationTools {
    type: 'midConversationTools';
    midConversationTools: Capability_MidConversationTools;
}
export interface ModelSpec_Capability_StructuredOutput {
    type: 'structuredOutput';
    structuredOutput: Capability_StructuredOutput;
}
export interface CreateAndStreamObjectiveResponse_Objective {
    type: 'objective';
    /**
     * The objective. Sent exactly once, as the first message. On a repeated
     *  request that attached to an existing objective, this is that
     *  objective rather than a newly created one.
     */
    objective: Objective;
}
export interface CreateAndStreamObjectiveResponse_Event {
    type: 'event';
    /**
     * An objective event, identical to the payloads Stream objective events
     *  yields — including transient hb_ heartbeats, and dlt_ text deltas when
     *  includeDeltas is set.
     */
    event: ObjectiveEvent;
}
export interface RevisionSnapshot_Agent {
    type: 'agent';
    agent: Agent;
}
export interface RevisionSnapshot_AgentVariation {
    type: 'agentVariation';
    agentVariation: AgentVariation;
}
export interface RevisionSnapshot_AgentSkill {
    type: 'agentSkill';
    agentSkill: AgentSkillDetail;
}
export interface RevisionSnapshot_MemoryLayer {
    type: 'memoryLayer';
    memoryLayer: MemoryLayer;
}
export interface RevisionSnapshot_MemoryEntry {
    type: 'memoryEntry';
    memoryEntry: MemoryEntryDetail;
}
export interface RevisionSnapshot_ToolSet {
    type: 'toolSet';
    toolSet: ToolSet;
}
export interface RevisionSnapshot_Tool {
    type: 'tool';
    tool: Tool;
}
export interface RevisionSnapshot_ToolSetSkill {
    type: 'toolSetSkill';
    toolSetSkill: ToolSetSkill;
}
export interface RevisionSnapshot_ToolSetSecret {
    type: 'toolSetSecret';
    toolSetSecret: ToolSetSecret;
}
export interface RevisionSnapshot_WorkspaceSecret {
    type: 'workspaceSecret';
    workspaceSecret: WorkspaceSecret;
}
export interface RevisionSnapshot_AiProviderKey {
    type: 'aiProviderKey';
    aiProviderKey: AIProviderKey;
}
export interface RevisionSnapshot_Widget {
    type: 'widget';
    widget: Widget;
}
export interface RevisionSnapshot_AgentPool {
    type: 'agentPool';
    agentPool: AgentPool;
}
export interface RevisionSnapshot_AgentSchedule {
    type: 'agentSchedule';
    agentSchedule: AgentSchedule;
}
export interface RevisionSnapshot_Model {
    type: 'model';
    model: Model;
}
export interface RevisionSnapshot_TelemetryDestination {
    type: 'telemetryDestination';
    telemetryDestination: TelemetryDestination;
}
export interface RevisionSnapshot_AgentJudge {
    type: 'agentJudge';
    agentJudge: AgentJudge;
}
/**
 * TOKEN_EXPIRED identifies access-token expiry beyond the 60-second clock-skew tolerance. That token cannot renew; use already-installed newer credentials or require explicit app reauthentication. SESSION_* reasons are terminal. Never infer renewability from HTTP status alone.
 */
export type WidgetSessionErrorReason = 'TOKEN_EXPIRED' | 'SESSION_REVOKED' | 'SESSION_EXPIRED' | 'SESSION_EXHAUSTED';
/**
 * google.rpc.ErrorInfo detail for widget lifecycle failures. Match both domain and reason; ignore unknown reasons rather than renewing automatically.
 */
export interface WidgetSessionErrorInfo {
    '@type': 'type.googleapis.com/google.rpc.ErrorInfo';
    domain: 'api.cadenya.com';
    reason: WidgetSessionErrorReason;
    /**
     * Optional non-sensitive context. Never contains tokens or secrets.
     */
    metadata?: Record<string, string>;
}
export type AgentPoolServiceListAgentPoolsState = 'AGENT_POOL_STATE_UNSPECIFIED' | 'AGENT_POOL_STATE_ACTIVE' | 'AGENT_POOL_STATE_INACTIVE' | 'AGENT_POOL_STATE_ARCHIVED';
export type AgentServiceListAgentsState = 'STATE_UNSPECIFIED' | 'STATE_DRAFT' | 'STATE_PUBLISHED' | 'STATE_ARCHIVED';
export type AgentServiceListAgentsVariationSelectionMode = 'VARIATION_SELECTION_MODE_UNSPECIFIED' | 'VARIATION_SELECTION_MODE_RANDOM' | 'VARIATION_SELECTION_MODE_WEIGHTED';
export type AgentServiceListAgentFeedbackSentiment = 'FEEDBACK_SENTIMENT_UNSPECIFIED' | 'FEEDBACK_SENTIMENT_POSITIVE' | 'FEEDBACK_SENTIMENT_NEGATIVE';
export type AgentServiceListAgentFeedbackSubmittedByType = 'PROFILE_TYPE_UNSPECIFIED' | 'PROFILE_TYPE_USER' | 'PROFILE_TYPE_API_KEY' | 'PROFILE_TYPE_SYSTEM' | 'PROFILE_TYPE_JUDGE';
/**
 * How the skill runs on this variation. Unset means inline.
 */
export type AddAgentVariationSkillRequestExecution2 = 'SKILL_EXECUTION_UNSPECIFIED' | 'SKILL_EXECUTION_INLINE' | 'SKILL_EXECUTION_SUB_AGENT';
/**
 * How the skill runs on this variation from now on. Objectives already
 *  running keep the mode they started with.
 */
export type UpdateAgentVariationSkillRequestExecution2 = 'SKILL_EXECUTION_UNSPECIFIED' | 'SKILL_EXECUTION_INLINE' | 'SKILL_EXECUTION_SUB_AGENT';
export type AgentServiceListAgentWebhookDeliveriesEventType = 'OBJECTIVE_EVENT_TYPE_UNSPECIFIED' | 'OBJECTIVE_EVENT_TYPE_USER_MESSAGE' | 'OBJECTIVE_EVENT_TYPE_TOOL_APPROVAL_REQUESTED' | 'OBJECTIVE_EVENT_TYPE_TOOL_APPROVED' | 'OBJECTIVE_EVENT_TYPE_TOOL_DENIED' | 'OBJECTIVE_EVENT_TYPE_TOOL_CALLED' | 'OBJECTIVE_EVENT_TYPE_ERROR' | 'OBJECTIVE_EVENT_TYPE_ASSISTANT_MESSAGE' | 'OBJECTIVE_EVENT_TYPE_TOOL_RESULT' | 'OBJECTIVE_EVENT_TYPE_TOOL_ERROR' | 'OBJECTIVE_EVENT_TYPE_CONTEXT_WINDOW_COMPACTED' | 'OBJECTIVE_EVENT_TYPE_MEMORY_READ' | 'OBJECTIVE_EVENT_TYPE_CANCELLED' | 'OBJECTIVE_EVENT_TYPE_SUB_AGENT_SPAWNED' | 'OBJECTIVE_EVENT_TYPE_SUB_AGENT_UPDATED' | 'OBJECTIVE_EVENT_TYPE_FINALIZED' | 'OBJECTIVE_EVENT_TYPE_NOTICE' | 'OBJECTIVE_EVENT_TYPE_TIMED_OUT' | 'OBJECTIVE_EVENT_TYPE_REASONING' | 'OBJECTIVE_EVENT_TYPE_STATE_CHANGED' | 'OBJECTIVE_EVENT_TYPE_HEARTBEAT' | 'OBJECTIVE_EVENT_TYPE_INTERRUPTED' | 'OBJECTIVE_EVENT_TYPE_ASSISTANT_MESSAGE_DELTA' | 'OBJECTIVE_EVENT_TYPE_REASONING_DELTA' | 'OBJECTIVE_EVENT_TYPE_TOOL_ELICITATION_REQUESTED' | 'OBJECTIVE_EVENT_TYPE_TOOL_ELICITATION_RESPONDED' | 'OBJECTIVE_EVENT_TYPE_TOOL_TASK_STARTED' | 'OBJECTIVE_EVENT_TYPE_TOOL_TASK_FINISHED' | 'OBJECTIVE_EVENT_TYPE_SKILL_INVOKED' | 'OBJECTIVE_EVENT_TYPE_FEEDBACK_SUBMITTED';
export type ModelServiceListModelsType = 'TYPE_UNSPECIFIED' | 'TYPE_LLM' | 'TYPE_DECISION';
export type ModelServiceListModelsState = 'STATE_UNSPECIFIED' | 'STATE_ENABLED' | 'STATE_DISABLED';
export type ObjectiveServiceListObjectivesState = 'OBJECTIVE_STATE_UNSPECIFIED' | 'OBJECTIVE_STATE_PENDING' | 'OBJECTIVE_STATE_RUNNING' | 'OBJECTIVE_STATE_WAITING' | 'OBJECTIVE_STATE_FAILED' | 'OBJECTIVE_STATE_CANCELLED' | 'OBJECTIVE_STATE_FINALIZED' | 'OBJECTIVE_STATE_TIMED_OUT' | 'OBJECTIVE_STATE_INTERRUPTING' | 'OBJECTIVE_STATE_IDLE';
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
export type CreateObjectiveRequestSubAgentInheritance2 = 'SUB_AGENT_INHERITANCE_NONE' | 'SUB_AGENT_INHERITANCE_DIRECT' | 'SUB_AGENT_INHERITANCE_ALL';
export type ObjectiveServiceListObjectiveElicitationsState = 'OBJECTIVE_ELICITATION_STATE_UNSPECIFIED' | 'OBJECTIVE_ELICITATION_STATE_CREATED' | 'OBJECTIVE_ELICITATION_STATE_PENDING' | 'OBJECTIVE_ELICITATION_STATE_RESPONDED' | 'OBJECTIVE_ELICITATION_STATE_EXPIRED' | 'OBJECTIVE_ELICITATION_STATE_CANCELLED';
/**
 * The responder's choice.
 */
export type RespondToObjectiveElicitationRequestAction2 = 'ELICITATION_ACTION_UNSPECIFIED' | 'ELICITATION_ACTION_ACCEPT' | 'ELICITATION_ACTION_DECLINE' | 'ELICITATION_ACTION_CANCEL';
export type ObjectiveServiceListObjectiveQueuedActionsState = 'STATE_UNSPECIFIED' | 'STATE_QUEUED' | 'STATE_SENT' | 'STATE_REMOVED' | 'STATE_DISCARDED';
export type ObjectiveServiceListObjectiveToolCallsStatus = 'TOOL_CALL_STATUS_UNSPECIFIED' | 'TOOL_CALL_STATUS_AUTO_APPROVED' | 'TOOL_CALL_STATUS_WAITING_FOR_APPROVAL' | 'TOOL_CALL_STATUS_APPROVED' | 'TOOL_CALL_STATUS_DENIED';
export type ObjectiveServiceListObjectiveToolCallsExecutionStatus = 'TOOL_CALL_EXECUTION_STATUS_UNSPECIFIED' | 'TOOL_CALL_EXECUTION_STATUS_PENDING' | 'TOOL_CALL_EXECUTION_STATUS_RUNNING' | 'TOOL_CALL_EXECUTION_STATUS_COMPLETED' | 'TOOL_CALL_EXECUTION_STATUS_ERRORED' | 'TOOL_CALL_EXECUTION_STATUS_WAITING_FOR_CONTENT' | 'TOOL_CALL_EXECUTION_STATUS_INTERRUPTED' | 'TOOL_CALL_EXECUTION_STATUS_WAITING_FOR_INPUT' | 'TOOL_CALL_EXECUTION_STATUS_WAITING_FOR_TASK';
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
export type CreateAndStreamObjectiveRequestSubAgentInheritance2 = 'SUB_AGENT_INHERITANCE_NONE' | 'SUB_AGENT_INHERITANCE_DIRECT' | 'SUB_AGENT_INHERITANCE_ALL';
export type RevisionServiceListRevisionsAction = 'REVISION_ACTION_UNSPECIFIED' | 'REVISION_ACTION_CREATE' | 'REVISION_ACTION_UPDATE' | 'REVISION_ACTION_DELETE' | 'REVISION_ACTION_STATE_CHANGE' | 'REVISION_ACTION_RESTORE' | 'REVISION_ACTION_APPROVE' | 'REVISION_ACTION_BASELINE';
export type RevisionServiceListRevisionsState = 'STATE_UNSPECIFIED' | 'STATE_APPLIED' | 'STATE_PROPOSED' | 'STATE_APPROVED' | 'STATE_REJECTED';
export type TelemetryDestinationServiceListTelemetryDestinationsState = 'STATE_UNSPECIFIED' | 'STATE_ENABLED' | 'STATE_DISABLED' | 'STATE_ARCHIVED';
export type ToolServiceListToolSetsState = 'STATE_UNSPECIFIED' | 'STATE_ACTIVE' | 'STATE_ARCHIVED';
export type ToolServiceListToolSetSkillsStates = 'STATE_UNSPECIFIED' | 'STATE_AVAILABLE' | 'STATE_OMITTED' | 'STATE_ARCHIVED';
export type ToolServiceListToolsStates = 'STATE_UNSPECIFIED' | 'STATE_AVAILABLE' | 'STATE_OMITTED' | 'STATE_ARCHIVED';
export type WidgetSessionServiceListWidgetSessionsState = 'STATE_UNSPECIFIED' | 'STATE_ACTIVE' | 'STATE_EXPIRED' | 'STATE_REVOKED' | 'STATE_EXHAUSTED';
export interface AIProviderKeyParam {
    metadata: ResourceMetadataParam;
    spec: AIProviderKeySpec;
}
export interface AIProviderKeyInfoParam {
}
export interface APIKeySpecParam {
    /**
     * Free-form description of what this API key is used for.
     */
    description?: string;
    /**
     * Scopes granted to this key. Each entry is a colon-separated
     *  resource:verb string (e.g. "objectives:manage").
     *
     *  Resources: agents, objectives, tools, memory, api_keys, workspaces,
     *  widgets, widget_sessions, tenants, endpoints (trusted endpoints),
     *  secrets, account.
     *  Verbs: read and manage, where manage implies read — a stored scope set
     *  is normalized to drop "x:read" when "x:manage" is present. The secrets
     *  and account resources support only manage. "*" is an explicit
     *  full-access grant.
     *
     *  api_keys also has the verb admin ("api_keys:admin"), which implies
     *  manage. It is required to create or change a key that reaches every
     *  workspace, and to manage keys created by other members; without it a
     *  caller manages only its own keys.
     *
     *  Some scopes depend on another: "tools:manage" cannot be granted
     *  without "secrets:manage", because tool set headers and base URLs
     *  resolve workspace secrets ({{ secrets.NAME }}) before the source is
     *  validated, synced, or called. A set that holds a scope without its
     *  dependency is rejected as invalid.
     *
     *  Scopes are deny-by-default: a key with an empty list can call only
     *  scope-free endpoints. Full access is always an explicit "*" grant.
     */
    permissions?: Array<string>;
    /**
     * When true the key reaches every workspace in the account, including
     *  workspaces created later, and workspace_assignments is ignored on
     *  requests. Reads then list every workspace the key currently reaches.
     */
    allWorkspaces: boolean;
    /**
     * Complete set of workspaces the key is assigned to. Order has no meaning
     *  and duplicates are collapsed. On create, at least one assignment is
     *  required unless all_workspaces is set. On update, selecting
     *  spec.workspace_assignments in update_mask replaces the entire set. Use
     *  the :addWorkspace and :removeWorkspace actions to change one workspace.
     */
    workspaceAssignments: Array<APIKeyWorkspaceAssignment>;
}
export interface AccountResourceMetadataParam {
    /**
     * Human-readable name for the resource (e.g., "Customer Support Agent", "Email Tool")
     *  Required for resources that users interact with directly
     */
    name: string;
    /**
     * External ID for the resource (e.g., a workflow ID from an external system)
     */
    externalId: string;
    /**
     * Key-value pairs for categorization and filtering. Values are 0-63
     *  alphanumeric characters with "-", "_", or "." allowed between; keys
     *  follow the same shape and additionally accept an optional DNS-subdomain
     *  prefix (e.g. "cadenya.com/") of at most 253 characters.
     *  Examples: {"environment": "production", "team": "platform", "version": "v2"}
     */
    labels: Record<string, string>;
}
export type AddAgentVariationAssignmentRequestParam = AddAgentVariationAssignmentRequest_ToolIdParam | AddAgentVariationAssignmentRequest_ToolSetIdParam | AddAgentVariationAssignmentRequest_SubAgentIdParam | AddAgentVariationAssignmentRequest_AgentPoolIdParam;
export interface AgentParam {
    /**
     * Resource metadata
     */
    metadata: ResourceMetadataParam;
    /**
     * Agent specification
     */
    spec: AgentSpec;
}
export interface AgentInfoParam {
    createdBy?: ProfileParam;
}
export interface AgentJudgeParam {
    metadata: ResourceMetadataParam;
    spec: AgentJudgeSpec;
    info: AgentJudgeInfoParam;
}
export interface AgentJudgeInfoParam {
    agentId: string;
    models: Array<ResourceMetadataParam>;
}
export interface AgentPoolParam {
    metadata: ResourceMetadataParam;
    spec: AgentPoolSpec;
}
export interface AgentPoolInfoParam {
    createdBy: ProfileParam;
}
export interface AgentScheduleParam {
    metadata: ResourceMetadataParam;
    spec: AgentScheduleSpec;
}
export interface AgentScheduleInfoParam {
    createdBy?: ProfileParam;
}
export interface AgentSkillDetailParam {
    metadata: ResourceMetadataParam;
    spec: AgentSkillSpec;
}
export interface AgentSkillInfoParam {
    createdBy?: ProfileParam;
}
export interface AgentVariationParam {
    /**
     * Resource metadata
     */
    metadata: ResourceMetadataParam;
    /**
     * Variation specification
     */
    spec: AgentVariationSpec;
}
export interface AgentVariationInfoParam {
    createdBy?: ProfileParam;
    /**
     * Thompson Sampling score: posterior mean of Beta(ts_alpha, ts_beta).
     *  Range [0, 1] where 0.5 = neutral, >0.5 = positive, <0.5 = negative.
     */
    score: number;
    /**
     * Total number of objective feedbacks received for this variation
     */
    feedbackCount: number;
}
export interface BareMetadataParam {
}
export interface Config_OpenAPIParam {
    path?: string;
    method?: string;
}
export interface CreateAgentVariationRequestParam {
    metadata: CreateResourceMetadata;
    spec: AgentVariationSpec;
}
export interface MemoryEntryDetailParam {
    metadata: ResourceMetadataParam;
    spec: MemoryEntrySpec;
    /**
     * The resolved body of the entry. For entries created or updated via an
     *  upload_id, this is the ingested content, not the original upload handle.
     *  May be empty; an entry with only a key and description is valid.
     */
    content: string;
}
export interface MemoryEntryInfoParam {
    createdBy?: ProfileParam;
}
export interface MemoryLayerParam {
    metadata: ResourceMetadataParam;
    spec: MemoryLayerSpecParam;
}
export interface MemoryLayerInfoParam {
    createdBy?: ProfileParam;
}
export interface MemoryLayerSpecParam {
    /**
     * Human-readable description of the layer's purpose. Layers the runtime
     *  creates have a generated description.
     */
    description?: string;
    /**
     * The agent this memory belongs to. Required on create, where it accepts
     *  the canonical agent_… ID or external_id:<value>; reads return the
     *  canonical ID. Cannot be changed. Empty only on layers created before
     *  layers belonged to agents; no objective reads those by scope.
     */
    agentId: string;
    /**
     * Separates several layers of the same agent, tenant and subject. An
     *  objective created with this episodic_memory key reads and writes the
     *  layer; a layer with no key is read by every objective in its scope.
     *  Optional on create; cannot be changed.
     */
    episodicKey: string;
}
export interface ModelParam {
    /**
     * Resource metadata
     */
    metadata: ResourceMetadataParam;
    /**
     * Model specification
     */
    spec: ModelSpec;
}
export interface ModelInfoParam {
}
export interface ObjectiveEpisodicConfigParam {
    /**
     * The caller-supplied episodic key. Objectives created with the same key
     *  (for the same agent, tenant and subject) share one episodic memory layer.
     *  Empty on a response when the agent's always_include_subject_memories let
     *  the objective rely on its subject instead of a key.
     */
    key: string;
}
export interface ProfileParam {
    metadata: AccountResourceMetadataParam;
    spec: ProfileSpec;
}
export type RemoveAgentVariationAssignmentRequestParam = RemoveAgentVariationAssignmentRequest_ToolIdParam | RemoveAgentVariationAssignmentRequest_ToolSetIdParam | RemoveAgentVariationAssignmentRequest_SubAgentIdParam | RemoveAgentVariationAssignmentRequest_AgentPoolIdParam;
export interface ResourceMetadataParam {
    /**
     * Human-readable name for the resource (e.g., "Customer Support Agent", "Email Tool")
     *  Required for resources that users interact with directly
     */
    name: string;
    /**
     * External ID for the resource (e.g., a workflow ID from an external system)
     */
    externalId: string;
    /**
     * Key-value pairs for categorization and filtering. Values are 0-63
     *  alphanumeric characters with "-", "_", or "." allowed between; keys
     *  follow the same shape and additionally accept an optional DNS-subdomain
     *  prefix (e.g. "cadenya.com/") of at most 253 characters.
     *  Examples: {"environment": "production", "team": "platform", "version": "v2"}
     */
    labels: Record<string, string>;
}
export type RevisionSnapshotParam = RevisionSnapshot_AgentParam | RevisionSnapshot_AgentVariationParam | RevisionSnapshot_AgentSkillParam | RevisionSnapshot_MemoryLayerParam | RevisionSnapshot_MemoryEntryParam | RevisionSnapshot_ToolSetParam | RevisionSnapshot_ToolParam | RevisionSnapshot_ToolSetSkillParam | RevisionSnapshot_ToolSetSecretParam | RevisionSnapshot_WorkspaceSecretParam | RevisionSnapshot_AiProviderKeyParam | RevisionSnapshot_WidgetParam | RevisionSnapshot_AgentPoolParam | RevisionSnapshot_AgentScheduleParam | RevisionSnapshot_ModelParam | RevisionSnapshot_TelemetryDestinationParam | RevisionSnapshot_AgentJudgeParam;
export interface SkillResourceParam {
}
export interface SubjectReferenceParam {
}
export interface TelemetryDestinationParam {
    metadata: ResourceMetadataParam;
    spec: TelemetryDestinationSpec;
}
export interface TelemetryDestinationInfoParam {
}
export interface TenantReferenceParam {
}
export interface ToolParam {
    metadata: ResourceMetadataParam;
    spec: ToolSpecParam;
}
export interface ToolInfoParam {
    toolSet?: ResourceMetadataParam;
    createdBy?: ProfileParam;
}
export interface ToolSetParam {
    metadata: ResourceMetadataParam;
    spec: ToolSetSpec;
}
export interface ToolSetInfoParam {
    createdBy?: ProfileParam;
    availableTools: number;
    omittedTools: number;
}
export interface ToolSetSecretParam {
    metadata: ResourceMetadataParam;
    spec: ToolSetSecretSpec;
}
export interface ToolSetSecretInfoParam {
    createdBy?: ProfileParam;
}
export interface ToolSetSkillParam {
    /**
     * metadata.name is the skill's name on its server.
     */
    metadata: ResourceMetadataParam;
    spec: ToolSetSkillSpecParam;
}
export interface ToolSetSkillInfoParam {
    toolSet: ResourceMetadataParam;
}
export interface ToolSetSkillSpecParam {
}
export interface ToolSpecParam {
    description: string;
    requiresApproval: boolean;
    /**
     * The tool's JSON Schema, as handed to the LLM. Required, but may be the
     *  empty object `{}` for a tool that takes no arguments. Requiring it rather
     *  than defaulting it means a misspelled field name (`inputSchema`, say) is a
     *  400 instead of a silently parameterless tool.
     */
    parameters: Record<string, unknown>;
    /**
     * Configuration for this specific tool. Its transport is derived from the
     *  tool set adapter, while details such as endpoint and method are stored on
     *  the tool itself.
     *
     *  Required, and exactly one adapter must be set.
     */
    config: ToolSpec_ConfigParam;
    /**
     * The name provided to the LLM, which may differ from the metadata.name on the tool.
     *  LLMs have specific length and format requirements, and tool set sources may not comply
     *  with them, so Cadenya does its best to format names into a usable format.
     */
    llmToolName?: string;
    /**
     * The tool's own actions. They apply after every rule on the tool set, so
     *  they win every conflict; the tool's result transforms run last. Only
     *  allowed on tools managed through the API: a tool that comes from a sync
     *  or from just-in-time loading is replaced when its upstream definition
     *  changes, so use a rule with `tool.name == "..."` for those.
     */
    actions?: ToolActions;
}
export type ToolSpec_ConfigParam = ToolSpec_Config_Http | ToolSpec_Config_Mcp | ToolSpec_Config_OpenapiParam | ToolSpec_Config_Bare;
export interface WidgetParam {
    metadata: ResourceMetadataParam;
    spec: WidgetSpec;
}
export interface WidgetInfoParam {
    createdBy?: ProfileParam;
}
export interface WidgetSessionSpecParam {
    /**
     * Widget this session is minted against. Accepts the canonical `wgt_…` form
     *  or the `external_id:<value>` form.
     */
    widgetId: string;
    /**
     * Required tenant assertion — the customer's organization identifier.
     *  Upserts the tenant record in the workspace. Every conversation created
     *  through this session inherits the tenant and subject identity.
     */
    tenant: TenantAssertion;
    /**
     * Required subject assertion — the visitor's ID within the tenant.
     *  Sessions with the same tenant and subject share conversation history on
     *  the same widget and agent, subject to the current session's permissions.
     *  A static ID deliberately shares that history; use a distinct ID per
     *  visitor when their conversations should be separate.
     */
    subject: SubjectAssertion;
    /**
     * Hard session expiry. Tokens never outlive it; after it passes the session
     *  transitions to STATE_EXPIRED. Defaults to a server-chosen horizon when
     *  unset.
     */
    expiresAt?: string;
    /**
     * Parameters forced onto tool calls made by this session's conversations.
     *  A pinned parameter is removed from the tool schema the LLM sees, and its
     *  value is always overwritten server-side with the pinned value — so the
     *  model cannot be tricked into calling a tool with a different id than the
     *  one the session was minted for (e.g. pin "workspaceId" for an OpenAPI
     *  tool with a /workspaces/{workspaceId} path). Flows to every objective
     *  the session creates. See ToolRule for binding pinned keys to nested or
     *  differently named parameters.
     */
    pinnedParameters?: Record<string, string>;
    /**
     * Whether the sub-agents a conversation starts receive the session's
     *  pinned_parameters. Unset means none do, so a sub-agent's tool calls are
     *  not held to the pinned values. Flows to every objective the session
     *  creates, as CreateObjectiveRequest.sub_agent_inheritance.
     */
    subAgentInheritance?: WidgetSessionSpecSubAgentInheritance;
}
export interface WorkspaceSecretParam {
    metadata: ResourceMetadataParam;
    spec: WorkspaceSecretSpec;
}
export interface WorkspaceSecretInfoParam {
    createdBy?: ProfileParam;
}
export interface ToolSpec_Config_OpenapiParam {
    type: 'openapi';
    openapi: Config_OpenAPIParam;
}
export interface AddAgentVariationAssignmentRequest_ToolIdParam {
    type: 'toolId';
    toolId: string;
}
export interface AddAgentVariationAssignmentRequest_ToolSetIdParam {
    type: 'toolSetId';
    toolSetId: string;
}
export interface AddAgentVariationAssignmentRequest_SubAgentIdParam {
    type: 'subAgentId';
    subAgentId: string;
}
export interface AddAgentVariationAssignmentRequest_AgentPoolIdParam {
    type: 'agentPoolId';
    /**
     * Canonical agent pool ID in the variation's workspace.
     */
    agentPoolId: string;
}
export interface RemoveAgentVariationAssignmentRequest_ToolIdParam {
    type: 'toolId';
    toolId: string;
}
export interface RemoveAgentVariationAssignmentRequest_ToolSetIdParam {
    type: 'toolSetId';
    toolSetId: string;
}
export interface RemoveAgentVariationAssignmentRequest_SubAgentIdParam {
    type: 'subAgentId';
    subAgentId: string;
}
export interface RemoveAgentVariationAssignmentRequest_AgentPoolIdParam {
    type: 'agentPoolId';
    /**
     * Canonical agent pool ID in the variation's workspace.
     */
    agentPoolId: string;
}
export interface RevisionSnapshot_AgentParam {
    type: 'agent';
    agent: AgentParam;
}
export interface RevisionSnapshot_AgentVariationParam {
    type: 'agentVariation';
    agentVariation: AgentVariationParam;
}
export interface RevisionSnapshot_AgentSkillParam {
    type: 'agentSkill';
    agentSkill: AgentSkillDetailParam;
}
export interface RevisionSnapshot_MemoryLayerParam {
    type: 'memoryLayer';
    memoryLayer: MemoryLayerParam;
}
export interface RevisionSnapshot_MemoryEntryParam {
    type: 'memoryEntry';
    memoryEntry: MemoryEntryDetailParam;
}
export interface RevisionSnapshot_ToolSetParam {
    type: 'toolSet';
    toolSet: ToolSetParam;
}
export interface RevisionSnapshot_ToolParam {
    type: 'tool';
    tool: ToolParam;
}
export interface RevisionSnapshot_ToolSetSkillParam {
    type: 'toolSetSkill';
    toolSetSkill: ToolSetSkillParam;
}
export interface RevisionSnapshot_ToolSetSecretParam {
    type: 'toolSetSecret';
    toolSetSecret: ToolSetSecretParam;
}
export interface RevisionSnapshot_WorkspaceSecretParam {
    type: 'workspaceSecret';
    workspaceSecret: WorkspaceSecretParam;
}
export interface RevisionSnapshot_AiProviderKeyParam {
    type: 'aiProviderKey';
    aiProviderKey: AIProviderKeyParam;
}
export interface RevisionSnapshot_WidgetParam {
    type: 'widget';
    widget: WidgetParam;
}
export interface RevisionSnapshot_AgentPoolParam {
    type: 'agentPool';
    agentPool: AgentPoolParam;
}
export interface RevisionSnapshot_AgentScheduleParam {
    type: 'agentSchedule';
    agentSchedule: AgentScheduleParam;
}
export interface RevisionSnapshot_ModelParam {
    type: 'model';
    model: ModelParam;
}
export interface RevisionSnapshot_TelemetryDestinationParam {
    type: 'telemetryDestination';
    telemetryDestination: TelemetryDestinationParam;
}
export interface RevisionSnapshot_AgentJudgeParam {
    type: 'agentJudge';
    agentJudge: AgentJudgeParam;
}
export declare function wireArray<T>(value: Array<T> | null | undefined, fn: (v: T) => unknown): unknown;
export declare function wireMap<T>(value: Record<string, T> | null | undefined, fn: (v: T) => unknown): unknown;
export declare function wireAIProviderKey(value: AIProviderKeyParam | null | undefined): unknown;
export declare function wireAIProviderKeyInfo(value: AIProviderKeyInfoParam | null | undefined): unknown;
export declare function wireAPIKeySpec(value: APIKeySpecParam | null | undefined): unknown;
export declare function wireAccountResourceMetadata(value: AccountResourceMetadataParam | null | undefined): unknown;
export declare function wireAddAgentVariationAssignmentRequest(value: AddAgentVariationAssignmentRequestParam | null | undefined): unknown;
export declare function wireAgent(value: AgentParam | null | undefined): unknown;
export declare function wireAgentInfo(value: AgentInfoParam | null | undefined): unknown;
export declare function wireAgentJudge(value: AgentJudgeParam | null | undefined): unknown;
export declare function wireAgentJudgeInfo(value: AgentJudgeInfoParam | null | undefined): unknown;
export declare function wireAgentPool(value: AgentPoolParam | null | undefined): unknown;
export declare function wireAgentPoolInfo(value: AgentPoolInfoParam | null | undefined): unknown;
export declare function wireAgentSchedule(value: AgentScheduleParam | null | undefined): unknown;
export declare function wireAgentScheduleInfo(value: AgentScheduleInfoParam | null | undefined): unknown;
export declare function wireAgentSkillDetail(value: AgentSkillDetailParam | null | undefined): unknown;
export declare function wireAgentSkillInfo(value: AgentSkillInfoParam | null | undefined): unknown;
export declare function wireAgentVariation(value: AgentVariationParam | null | undefined): unknown;
export declare function wireAgentVariationInfo(value: AgentVariationInfoParam | null | undefined): unknown;
export declare function wireBareMetadata(value: BareMetadataParam | null | undefined): unknown;
export declare function wireConfig_OpenAPI(value: Config_OpenAPIParam | null | undefined): unknown;
export declare function wireCreateAgentVariationRequest(value: CreateAgentVariationRequestParam | null | undefined): unknown;
export declare function wireMemoryEntryDetail(value: MemoryEntryDetailParam | null | undefined): unknown;
export declare function wireMemoryEntryInfo(value: MemoryEntryInfoParam | null | undefined): unknown;
export declare function wireMemoryLayer(value: MemoryLayerParam | null | undefined): unknown;
export declare function wireMemoryLayerInfo(value: MemoryLayerInfoParam | null | undefined): unknown;
export declare function wireMemoryLayerSpec(value: MemoryLayerSpecParam | null | undefined): unknown;
export declare function wireModel(value: ModelParam | null | undefined): unknown;
export declare function wireModelInfo(value: ModelInfoParam | null | undefined): unknown;
export declare function wireObjectiveEpisodicConfig(value: ObjectiveEpisodicConfigParam | null | undefined): unknown;
export declare function wireProfile(value: ProfileParam | null | undefined): unknown;
export declare function wireRemoveAgentVariationAssignmentRequest(value: RemoveAgentVariationAssignmentRequestParam | null | undefined): unknown;
export declare function wireResourceMetadata(value: ResourceMetadataParam | null | undefined): unknown;
export declare function wireRevisionSnapshot(value: RevisionSnapshotParam | null | undefined): unknown;
export declare function wireSkillResource(value: SkillResourceParam | null | undefined): unknown;
export declare function wireSubjectReference(value: SubjectReferenceParam | null | undefined): unknown;
export declare function wireTelemetryDestination(value: TelemetryDestinationParam | null | undefined): unknown;
export declare function wireTelemetryDestinationInfo(value: TelemetryDestinationInfoParam | null | undefined): unknown;
export declare function wireTenantReference(value: TenantReferenceParam | null | undefined): unknown;
export declare function wireTool(value: ToolParam | null | undefined): unknown;
export declare function wireToolInfo(value: ToolInfoParam | null | undefined): unknown;
export declare function wireToolSet(value: ToolSetParam | null | undefined): unknown;
export declare function wireToolSetInfo(value: ToolSetInfoParam | null | undefined): unknown;
export declare function wireToolSetSecret(value: ToolSetSecretParam | null | undefined): unknown;
export declare function wireToolSetSecretInfo(value: ToolSetSecretInfoParam | null | undefined): unknown;
export declare function wireToolSetSkill(value: ToolSetSkillParam | null | undefined): unknown;
export declare function wireToolSetSkillInfo(value: ToolSetSkillInfoParam | null | undefined): unknown;
export declare function wireToolSetSkillSpec(value: ToolSetSkillSpecParam | null | undefined): unknown;
export declare function wireToolSpec(value: ToolSpecParam | null | undefined): unknown;
export declare function wireToolSpec_Config(value: ToolSpec_ConfigParam | null | undefined): unknown;
export declare function wireWidget(value: WidgetParam | null | undefined): unknown;
export declare function wireWidgetInfo(value: WidgetInfoParam | null | undefined): unknown;
export declare function wireWidgetSessionSpec(value: WidgetSessionSpecParam | null | undefined): unknown;
export declare function wireWorkspaceSecret(value: WorkspaceSecretParam | null | undefined): unknown;
export declare function wireWorkspaceSecretInfo(value: WorkspaceSecretInfoParam | null | undefined): unknown;
export declare function wireToolSpec_Config_Openapi(value: ToolSpec_Config_OpenapiParam | null | undefined): unknown;
export declare function wireAddAgentVariationAssignmentRequest_ToolId(value: AddAgentVariationAssignmentRequest_ToolIdParam | null | undefined): unknown;
export declare function wireAddAgentVariationAssignmentRequest_ToolSetId(value: AddAgentVariationAssignmentRequest_ToolSetIdParam | null | undefined): unknown;
export declare function wireAddAgentVariationAssignmentRequest_SubAgentId(value: AddAgentVariationAssignmentRequest_SubAgentIdParam | null | undefined): unknown;
export declare function wireAddAgentVariationAssignmentRequest_AgentPoolId(value: AddAgentVariationAssignmentRequest_AgentPoolIdParam | null | undefined): unknown;
export declare function wireRemoveAgentVariationAssignmentRequest_ToolId(value: RemoveAgentVariationAssignmentRequest_ToolIdParam | null | undefined): unknown;
export declare function wireRemoveAgentVariationAssignmentRequest_ToolSetId(value: RemoveAgentVariationAssignmentRequest_ToolSetIdParam | null | undefined): unknown;
export declare function wireRemoveAgentVariationAssignmentRequest_SubAgentId(value: RemoveAgentVariationAssignmentRequest_SubAgentIdParam | null | undefined): unknown;
export declare function wireRemoveAgentVariationAssignmentRequest_AgentPoolId(value: RemoveAgentVariationAssignmentRequest_AgentPoolIdParam | null | undefined): unknown;
export declare function wireRevisionSnapshot_Agent(value: RevisionSnapshot_AgentParam | null | undefined): unknown;
export declare function wireRevisionSnapshot_AgentVariation(value: RevisionSnapshot_AgentVariationParam | null | undefined): unknown;
export declare function wireRevisionSnapshot_AgentSkill(value: RevisionSnapshot_AgentSkillParam | null | undefined): unknown;
export declare function wireRevisionSnapshot_MemoryLayer(value: RevisionSnapshot_MemoryLayerParam | null | undefined): unknown;
export declare function wireRevisionSnapshot_MemoryEntry(value: RevisionSnapshot_MemoryEntryParam | null | undefined): unknown;
export declare function wireRevisionSnapshot_ToolSet(value: RevisionSnapshot_ToolSetParam | null | undefined): unknown;
export declare function wireRevisionSnapshot_Tool(value: RevisionSnapshot_ToolParam | null | undefined): unknown;
export declare function wireRevisionSnapshot_ToolSetSkill(value: RevisionSnapshot_ToolSetSkillParam | null | undefined): unknown;
export declare function wireRevisionSnapshot_ToolSetSecret(value: RevisionSnapshot_ToolSetSecretParam | null | undefined): unknown;
export declare function wireRevisionSnapshot_WorkspaceSecret(value: RevisionSnapshot_WorkspaceSecretParam | null | undefined): unknown;
export declare function wireRevisionSnapshot_AiProviderKey(value: RevisionSnapshot_AiProviderKeyParam | null | undefined): unknown;
export declare function wireRevisionSnapshot_Widget(value: RevisionSnapshot_WidgetParam | null | undefined): unknown;
export declare function wireRevisionSnapshot_AgentPool(value: RevisionSnapshot_AgentPoolParam | null | undefined): unknown;
export declare function wireRevisionSnapshot_AgentSchedule(value: RevisionSnapshot_AgentScheduleParam | null | undefined): unknown;
export declare function wireRevisionSnapshot_Model(value: RevisionSnapshot_ModelParam | null | undefined): unknown;
export declare function wireRevisionSnapshot_TelemetryDestination(value: RevisionSnapshot_TelemetryDestinationParam | null | undefined): unknown;
export declare function wireRevisionSnapshot_AgentJudge(value: RevisionSnapshot_AgentJudgeParam | null | undefined): unknown;
//# sourceMappingURL=types.d.ts.map