BEGIN;

INSERT INTO "Server" (id, name, provider, region, cpu, "ramGb", "storageGb", "ipAddress", "projectId", "environmentId", "createdAt", "updatedAt")
SELECT gen_random_uuid(), v.name, v.provider, v.region, v.cpu, v.ram, v.disk, v.ip, e."projectId", e.id, now() AT TIME ZONE 'utc', now() AT TIME ZONE 'utc'
FROM (VALUES
  ('api-01', 'AWS', 'eu-west-3', 4, 8, 100, '10.0.1.11'),
  ('cache-01', 'Azure', 'westeurope', 2, 16, 50, '10.0.1.12'),
  ('backup-01', 'OVH', 'gra', 2, 4, 1000, '10.0.3.10')
) AS v(name, provider, region, cpu, ram, disk, ip)
CROSS JOIN (SELECT id, "projectId" FROM "Environment" ORDER BY (name = 'PRODUCTION') DESC, "createdAt" LIMIT 1) e
ON CONFLICT ("projectId", name) DO NOTHING;

INSERT INTO "AlertRule" (id, metric, operator, threshold, severity, "updatedAt")
SELECT gen_random_uuid(), v.metric::"AlertMetric", 'GT', v.threshold, v.severity::"Severity", now() AT TIME ZONE 'utc'
FROM (VALUES ('CPU', 70, 'WARNING'), ('CPU', 90, 'CRITICAL'), ('RAM', 85, 'WARNING'), ('RAM', 95, 'CRITICAL')) AS v(metric, threshold, severity)
WHERE NOT EXISTS (
  SELECT 1 FROM "AlertRule" r
  WHERE r."serverId" IS NULL AND r.metric = v.metric::"AlertMetric" AND r.threshold = v.threshold
);

INSERT INTO "Metric" ("serverId", "cpuPercent", "ramPercent", "timestamp", "createdAt")
SELECT s.id, v.cpu, v.ram, now() AT TIME ZONE 'utc', now() AT TIME ZONE 'utc'
FROM (VALUES ('api-01', 35, 50), ('cache-01', 60, 88), ('backup-01', 95, 70)) AS v(name, cpu, ram)
JOIN "Server" s ON s.name = v.name;

INSERT INTO "Alert" (id, severity, message, "serverId", "ruleId", "openedAt", "updatedAt")
SELECT gen_random_uuid(), r.severity, r.metric || ' above ' || r.threshold || '% on ' || s.name, s.id, r.id, now() AT TIME ZONE 'utc', now() AT TIME ZONE 'utc'
FROM "Server" s
JOIN LATERAL (SELECT "cpuPercent", "ramPercent" FROM "Metric" WHERE "serverId" = s.id ORDER BY "timestamp" DESC LIMIT 1) m ON true
JOIN "AlertRule" r ON r.enabled AND r.operator = 'GT' AND (r."serverId" IS NULL OR r."serverId" = s.id)
  AND ((r.metric = 'CPU' AND m."cpuPercent" > r.threshold) OR (r.metric = 'RAM' AND m."ramPercent" > r.threshold))
WHERE s.name IN ('api-01', 'cache-01', 'backup-01')
  AND NOT EXISTS (SELECT 1 FROM "Alert" a WHERE a."serverId" = s.id AND a."ruleId" = r.id AND a.status <> 'RESOLVED');

COMMIT;
