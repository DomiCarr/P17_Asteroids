#!/bin/zsh
# export_code.sh

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
OUTPUT_FILE="$SCRIPT_DIR/export_code.txt"

# 1. Extensions autorisées (retrait définitif de .svg)
INCLUDE_EXTS=("py" "html" "css" "js" "ts" "md" "json" "yml" "yaml" "toml" "ini" "cfg" "txt" "sql" "sh")

# 2. Dossiers à ignorer
EXCLUDE_DIRS=(
  ".git"
  "__pycache__"
  "_dev_utils"
  "env"
  ".venv"
  ".pytest_cache"
  ".mypy_cache"
  ".ruff_cache"
  "node_modules"
  "dist"
  "build"
)

# 3. Fichiers de config autorisés (retrait de package.json, package-lock.json et svg)
SPECIAL_FILES=(
  ".gitignore"
  ".env.example"
  "Dockerfile"
  "docker-compose.yml"
  "docker-compose.yaml"
  "Makefile"
  "tsconfig.json"
  "vite.config.ts"
)

# Fichiers à exclure de l'arborescence ET de la concaténation
EXCLUDE_FILE_NAMES=(
  ".DS_Store"
  ".coverage"
  "coverage.xml"
  "package.json"
  "package-lock.json"
)

EXCLUDE_FILE_GLOBS=(
  "*.pyc" "*.pyo" "*.pyd" "*.log" "*.sqlite" "*.sqlite3" "*.db" "*.pem" "*.key" "*.p12" "*.svg"
)

rm -f "$OUTPUT_FILE"
now="$(date '+%Y-%m-%d %H:%M:%S')"

write_header() {
  {
    echo "================================================================================"
    echo "EXPORT STRUCTURE & CODE APP"
    echo "Generated: $now"
    echo "Project root: $PROJECT_ROOT"
    echo "================================================================================"
    echo
  } >> "$OUTPUT_FILE"
}

print_tree() {
  local dir="$1"
  local indent="$2"
  for f in "$dir"/*(ND); do
    [[ ! -e "$f" ]] && continue
    local base_f="$(basename "$f")"
    for ex in "${EXCLUDE_DIRS[@]}"; do [[ "$base_f" == "$ex" ]] && continue 2; done
    for ex_file in "${EXCLUDE_FILE_NAMES[@]}"; do [[ "$base_f" == "$ex_file" ]] && continue 2; done
    # Exclure aussi les globs (comme .svg) de l'arbre
    for g in "${EXCLUDE_FILE_GLOBS[@]}"; do [[ "$base_f" == $~g ]] && continue 2; done

    echo "${indent}${f#$PROJECT_ROOT/}" >> "$OUTPUT_FILE"
    [[ -d "$f" ]] && print_tree "$f" "${indent}    "
  done
}

write_tree_section() {
  {
    echo "SECTION 1 — PROJECT STRUCTURE"
    echo "--------------------------------------------------------------------------------"
    echo "Listing all files and folders"
    echo
  } >> "$OUTPUT_FILE"
  print_tree "$PROJECT_ROOT" ""
  echo -e "\nEND SECTION 1\n" >> "$OUTPUT_FILE"
}

is_excluded() {
  local base_name="$(basename "$1")"
  for n in "${EXCLUDE_FILE_NAMES[@]}"; do [[ "$base_name" == "$n" ]] && return 0; done
  for g in "${EXCLUDE_FILE_GLOBS[@]}"; do [[ "$base_name" == $~g ]] && return 0; done
  return 1
}

write_concat_section() {
  {
    echo "SECTION 2 — CONCATENATED FILES"
    echo "--------------------------------------------------------------------------------"
    echo
  } >> "$OUTPUT_FILE"

  cd "$PROJECT_ROOT" || exit 1

  local prune_expr=""
  for d in "${EXCLUDE_DIRS[@]}"; do prune_expr="$prune_expr -name '$d' -o"; done
  prune_expr="${prune_expr% -o}"

  local match_expr=""
  for ext in "${INCLUDE_EXTS[@]}"; do match_expr="$match_expr -name '*.$ext' -o"; done
  for sf in "${SPECIAL_FILES[@]}"; do match_expr="$match_expr -name '$sf' -o"; done
  match_expr="${match_expr% -o}"

  eval "find . -type d \\( $prune_expr \\) -prune -o -type f \\( $match_expr \\) -print" \
  | sort \
  | while IFS= read -r f; do
      [[ -z "$f" ]] && continue
      # Double vérification pour bloquer package.json et les .svg
      if is_excluded "$f"; then continue; fi

      {
        echo "==============================================================================="
        echo "FILE: $f"
        echo "------------------------------------------------------------------------------"
        if stat -f "%z bytes | modified: %Sm" -t "%Y-%m-%d %H:%M:%S" "$f" >/dev/null 2>&1; then
          echo "META: $(stat -f "%z bytes | modified: %Sm" -t "%Y-%m-%d %H:%M:%S" "$f")"
        elif stat -c "%s bytes | modified: %y" "$f" >/dev/null 2>&1; then
          echo "META: $(stat -c "%s bytes | modified: %y" "$f")"
        fi
        echo "==============================================================================="
        echo
        cat "$f" 2>/dev/null || echo "***SKIPPED***"
        echo -e "\n\n"
      } >> "$OUTPUT_FILE"
    done
}

write_footer() {
  echo "================================================================================" >> "$OUTPUT_FILE"
  echo "END OF REVIEW BUNDLE" >> "$OUTPUT_FILE"
}

write_header
write_tree_section
write_concat_section
write_footer

echo "Export code generated → $OUTPUT_FILE"