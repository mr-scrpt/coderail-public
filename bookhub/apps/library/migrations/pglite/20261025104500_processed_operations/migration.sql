CREATE TABLE "processed_operations" (
	"operation" text,
	"operation_key" text,
	"fingerprint" text NOT NULL,
	"outcome" jsonb,
	"claimed_at" timestamp(3) with time zone NOT NULL,
	CONSTRAINT "processed_operations_pkey" PRIMARY KEY("operation","operation_key")
);
