#!/bin/bash
# KHC-DE Daily Discovery Script
# Usage: ./daily_discovery.sh "packaging manufacturer kenya"

set -e

QUERY="$1"
DATE=$(date +%Y-%m-%d)
SECTOR="unknown"

if [ -z "$QUERY" ]; then
    echo "Usage: ./daily_discovery.sh \"search query\""
    exit 1
fi

# Extract sector from query (simple heuristic)
if [[ "$QUERY" == *"manufactur"* ]]; then
    SECTOR="Manufacturing"
elif [[ "$QUERY" == *"logistics"* ]] || [[ "$QUERY" == *"transport"* ]]; then
    SECTOR="Logistics"
elif [[ "$QUERY" == *"hospital"* ]] || [[ "$QUERY" == *"medical"* ]]; then
    SECTOR="Healthcare"
elif [[ "$QUERY" == *"school"* ]] || [[ "$QUERY" == *"education"* ]]; then
    SECTOR="Education"
elif [[ "$QUERY" == *"agro"* ]] || [[ "$QUERY" == *"feed"* ]] || [[ "$QUERY" == *"seed"* ]]; then
    SECTOR="Agriculture"
fi

echo "=== Daily Discovery: $DATE ==="
echo "Query: $QUERY"
echo "Sector: $SECTOR"
echo ""
echo "Next steps:"
echo "1. Run Google Maps search for: $QUERY"
echo "2. Record findings in: data/raw/raw_discoveries.csv"
echo "3. Add evidence URLs from each discovery"
echo ""
echo "Tracking query in discovery log..."

# Append to discovery tracker
echo "$DATE,\"$QUERY\",0,,,$SECTOR,Session started" >> data/research/discovery_tracker.csv

echo "Discovery session logged. Happy hunting!"