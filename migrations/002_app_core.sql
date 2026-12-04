-- Trips (saved travel plans per user)
CREATE TABLE IF NOT EXISTS app.trips (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES app.users (id) ON DELETE CASCADE,
    thread_id TEXT NOT NULL,
    title VARCHAR(255) NOT NULL,
    prompt TEXT NOT NULL,
    answer TEXT,
    llm_calls INTEGER NOT NULL DEFAULT 0,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT trips_user_thread_unique UNIQUE (user_id, thread_id)
);

CREATE INDEX IF NOT EXISTS idx_trips_user_created
    ON app.trips (user_id, created_at DESC);

-- Usage metering (SaaS quotas later)
CREATE TABLE IF NOT EXISTS app.usage_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES app.users (id) ON DELETE CASCADE,
    event_type VARCHAR(64) NOT NULL,
    units INTEGER NOT NULL DEFAULT 1,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_usage_user_created
    ON app.usage_events (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_usage_user_type_created
    ON app.usage_events (user_id, event_type, created_at DESC);

-- Subscriptions (Stripe in a later week; defaults now)
CREATE TABLE IF NOT EXISTS app.subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES app.users (id) ON DELETE CASCADE,
    stripe_customer_id VARCHAR(255),
    plan_tier VARCHAR(32) NOT NULL DEFAULT 'free',
    status VARCHAR(32) NOT NULL DEFAULT 'active',
    current_period_end TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_plan
    ON app.subscriptions (plan_tier, status);