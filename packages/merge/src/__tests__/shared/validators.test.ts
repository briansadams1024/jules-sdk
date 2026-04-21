// Copyright 2026 Google LLC
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

import { describe, it, expect } from 'vitest';
import { validateBranchName, validateFilePath } from '../../shared/validators.js';

describe('validators', () => {
  describe('validateBranchName', () => {
    it('should allow valid branch names', () => {
      expect(() => validateBranchName('main')).not.toThrow();
      expect(() => validateBranchName('feature/login')).not.toThrow();
      expect(() => validateBranchName('bugfix-123')).not.toThrow();
      expect(() => validateBranchName('version.1')).not.toThrow();
      expect(() => validateBranchName('a/b/c')).not.toThrow();
      expect(() => validateBranchName('release-1.0')).not.toThrow();
    });

    it('should throw if branch starts with refs/', () => {
      expect(() => validateBranchName('refs/heads/main')).toThrow('RESERVED_BRANCH: Branch name must not start with refs/: refs/heads/main');
      expect(() => validateBranchName('refs/tags/v1.0')).toThrow('RESERVED_BRANCH');
    });

    it('should throw if branch contains spaces', () => {
      expect(() => validateBranchName('feature login')).toThrow('INVALID_BRANCH: Branch name contains spaces: feature login');
      expect(() => validateBranchName('feature\tlogin')).toThrow('INVALID_BRANCH');
      expect(() => validateBranchName(' feature')).toThrow('INVALID_BRANCH');
    });

    it('should throw if branch contains invalid characters', () => {
      expect(() => validateBranchName('feature~1')).toThrow('INVALID_BRANCH: Branch name contains invalid characters: feature~1');
      expect(() => validateBranchName('feature^1')).toThrow('INVALID_BRANCH');
      expect(() => validateBranchName('feature:1')).toThrow('INVALID_BRANCH');
      expect(() => validateBranchName('feature?1')).toThrow('INVALID_BRANCH');
      expect(() => validateBranchName('feature*1')).toThrow('INVALID_BRANCH');
      expect(() => validateBranchName('feature[1')).toThrow('INVALID_BRANCH');
      expect(() => validateBranchName('feature\\1')).toThrow('INVALID_BRANCH');
      expect(() => validateBranchName('feature\x7f1')).toThrow('INVALID_BRANCH');
      expect(() => validateBranchName('feature\x011')).toThrow('INVALID_BRANCH');
    });

    it('should throw if branch contains consecutive dots', () => {
      expect(() => validateBranchName('feature..1')).toThrow('INVALID_BRANCH: Branch name contains consecutive dots: feature..1');
    });

    it('should throw if branch ends with dot or slash', () => {
      expect(() => validateBranchName('feature.')).toThrow('INVALID_BRANCH: Branch name ends with dot or slash: feature.');
      expect(() => validateBranchName('feature/')).toThrow('INVALID_BRANCH: Branch name ends with dot or slash: feature/');
    });

    it('should throw if branch ends with .lock', () => {
      expect(() => validateBranchName('feature.lock')).toThrow('INVALID_BRANCH: Branch name ends with .lock: feature.lock');
    });
  });

  describe('validateFilePath', () => {
    it('should allow valid file paths', () => {
      expect(() => validateFilePath('src/index.ts')).not.toThrow();
      expect(() => validateFilePath('README.md')).not.toThrow();
      expect(() => validateFilePath('a/b/c/d.txt')).not.toThrow();
    });

    it('should throw if file path contains control characters', () => {
      expect(() => validateFilePath('src/index\x00.ts')).toThrow('CONTROL_CHAR: File path contains control characters: src/index\x00.ts');
      expect(() => validateFilePath('src/index\x01.ts')).toThrow('CONTROL_CHAR');
      expect(() => validateFilePath('src/index\x1f.ts')).toThrow('CONTROL_CHAR');
      expect(() => validateFilePath('src/index\x7f.ts')).toThrow('CONTROL_CHAR');
    });

    it('should throw if file path escapes repo root', () => {
      expect(() => validateFilePath('../src/index.ts')).toThrow('PATH_TRAVERSAL: File path escapes repo root: ../src/index.ts');
      expect(() => validateFilePath('src/../../index.ts')).toThrow('PATH_TRAVERSAL');
      expect(() => validateFilePath('..')).toThrow('PATH_TRAVERSAL');
      expect(() => validateFilePath('a/../b')).toThrow('PATH_TRAVERSAL');
    });

    it('should throw for windows style path traversal', () => {
      expect(() => validateFilePath('..\\src\\index.ts')).toThrow('PATH_TRAVERSAL');
      expect(() => validateFilePath('src\\..\\..\\index.ts')).toThrow('PATH_TRAVERSAL');
    });
  });
});
