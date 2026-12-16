/** Lessons built on the declarative ModelLesson kit; model-lessons.spec.ts tests each one. */
import * as sampling from '../src/lessons/sampling-and-averages/sim';
import { beginner as samplingBeginner } from '../src/lessons/sampling-and-averages/beginner';
import { diagram as samplingDiagram } from '../src/lessons/sampling-and-averages/diagram';
import samplingEn from '../content/sampling-and-averages/en.json' with { type: 'json' };
import * as cleaning from '../src/lessons/cleaning-order-data/sim';
import { beginner as cleaningBeginner } from '../src/lessons/cleaning-order-data/beginner';
import { diagram as cleaningDiagram } from '../src/lessons/cleaning-order-data/diagram';
import cleaningEn from '../content/cleaning-order-data/en.json' with { type: 'json' };
import * as churn from '../src/lessons/churn-thresholds/sim';
import { beginner as churnBeginner } from '../src/lessons/churn-thresholds/beginner';
import { diagram as churnDiagram } from '../src/lessons/churn-thresholds/diagram';
import churnEn from '../content/churn-thresholds/en.json' with { type: 'json' };
import * as abTesting from '../src/lessons/ab-testing/sim';
import { beginner as abTestingBeginner } from '../src/lessons/ab-testing/beginner';
import { diagram as abTestingDiagram } from '../src/lessons/ab-testing/diagram';
import abTestingEn from '../content/ab-testing/en.json' with { type: 'json' };
import * as arrayOperations from '../src/lessons/array-operations/sim';
import { beginner as arrayOperationsBeginner } from '../src/lessons/array-operations/beginner';
import { diagram as arrayOperationsDiagram } from '../src/lessons/array-operations/diagram';
import arrayOperationsEn from '../content/array-operations/en.json' with { type: 'json' };
import * as binarySearchTrees from '../src/lessons/binary-search-trees/sim';
import { beginner as binarySearchTreesBeginner } from '../src/lessons/binary-search-trees/beginner';
import { diagram as binarySearchTreesDiagram } from '../src/lessons/binary-search-trees/diagram';
import binarySearchTreesEn from '../content/binary-search-trees/en.json' with { type: 'json' };
import * as graphRepresentations from '../src/lessons/graph-representations/sim';
import { beginner as graphRepresentationsBeginner } from '../src/lessons/graph-representations/beginner';
import { diagram as graphRepresentationsDiagram } from '../src/lessons/graph-representations/diagram';
import graphRepresentationsEn from '../content/graph-representations/en.json' with { type: 'json' };
import * as priorityHeaps from '../src/lessons/priority-heaps/sim';
import { beginner as priorityHeapsBeginner } from '../src/lessons/priority-heaps/beginner';
import { diagram as priorityHeapsDiagram } from '../src/lessons/priority-heaps/diagram';
import priorityHeapsEn from '../content/priority-heaps/en.json' with { type: 'json' };
import * as searchComplexity from '../src/lessons/search-complexity/sim';
import { beginner as searchComplexityBeginner } from '../src/lessons/search-complexity/beginner';
import { diagram as searchComplexityDiagram } from '../src/lessons/search-complexity/diagram';
import searchComplexityEn from '../content/search-complexity/en.json' with { type: 'json' };
import * as sortingAlgorithms from '../src/lessons/sorting-algorithms/sim';
import { beginner as sortingAlgorithmsBeginner } from '../src/lessons/sorting-algorithms/beginner';
import { diagram as sortingAlgorithmsDiagram } from '../src/lessons/sorting-algorithms/diagram';
import sortingAlgorithmsEn from '../content/sorting-algorithms/en.json' with { type: 'json' };
import * as slidingWindows from '../src/lessons/sliding-windows/sim';
import { beginner as slidingWindowsBeginner } from '../src/lessons/sliding-windows/beginner';
import { diagram as slidingWindowsDiagram } from '../src/lessons/sliding-windows/diagram';
import slidingWindowsEn from '../content/sliding-windows/en.json' with { type: 'json' };
import * as recursionBacktracking from '../src/lessons/recursion-backtracking/sim';
import { beginner as recursionBacktrackingBeginner } from '../src/lessons/recursion-backtracking/beginner';
import { diagram as recursionBacktrackingDiagram } from '../src/lessons/recursion-backtracking/diagram';
import recursionBacktrackingEn from '../content/recursion-backtracking/en.json' with { type: 'json' };
import * as graphTraversal from '../src/lessons/graph-traversal/sim';
import { beginner as graphTraversalBeginner } from '../src/lessons/graph-traversal/beginner';
import { diagram as graphTraversalDiagram } from '../src/lessons/graph-traversal/diagram';
import graphTraversalEn from '../content/graph-traversal/en.json' with { type: 'json' };
import * as dynamicProgramming from '../src/lessons/dynamic-programming/sim';
import { beginner as dynamicProgrammingBeginner } from '../src/lessons/dynamic-programming/beginner';
import { diagram as dynamicProgrammingDiagram } from '../src/lessons/dynamic-programming/diagram';
import dynamicProgrammingEn from '../content/dynamic-programming/en.json' with { type: 'json' };
import * as bitsAndQubits from '../src/lessons/bits-and-qubits/sim';
import { beginner as bitsAndQubitsBeginner } from '../src/lessons/bits-and-qubits/beginner';
import { diagram as bitsAndQubitsDiagram } from '../src/lessons/bits-and-qubits/diagram';
import bitsAndQubitsEn from '../content/bits-and-qubits/en.json' with { type: 'json' };
import * as quantumGates from '../src/lessons/quantum-gates/sim';
import { beginner as quantumGatesBeginner } from '../src/lessons/quantum-gates/beginner';
import { diagram as quantumGatesDiagram } from '../src/lessons/quantum-gates/diagram';
import quantumGatesEn from '../content/quantum-gates/en.json' with { type: 'json' };
import * as quantumInterference from '../src/lessons/quantum-interference/sim';
import { beginner as quantumInterferenceBeginner } from '../src/lessons/quantum-interference/beginner';
import { diagram as quantumInterferenceDiagram } from '../src/lessons/quantum-interference/diagram';
import quantumInterferenceEn from '../content/quantum-interference/en.json' with { type: 'json' };
import * as quantumEntanglement from '../src/lessons/quantum-entanglement/sim';
import { beginner as quantumEntanglementBeginner } from '../src/lessons/quantum-entanglement/beginner';
import { diagram as quantumEntanglementDiagram } from '../src/lessons/quantum-entanglement/diagram';
import quantumEntanglementEn from '../content/quantum-entanglement/en.json' with { type: 'json' };
import * as quantumNoise from '../src/lessons/quantum-noise/sim';
import { beginner as quantumNoiseBeginner } from '../src/lessons/quantum-noise/beginner';
import { diagram as quantumNoiseDiagram } from '../src/lessons/quantum-noise/diagram';
import quantumNoiseEn from '../content/quantum-noise/en.json' with { type: 'json' };
import * as quantumAlgorithms from '../src/lessons/quantum-algorithms/sim';
import { beginner as quantumAlgorithmsBeginner } from '../src/lessons/quantum-algorithms/beginner';
import { diagram as quantumAlgorithmsDiagram } from '../src/lessons/quantum-algorithms/diagram';
import quantumAlgorithmsEn from '../content/quantum-algorithms/en.json' with { type: 'json' };
import * as inference from '../src/lessons/llm-inference-serving/sim';
import { beginner as inferenceBeginner } from '../src/lessons/llm-inference-serving/beginner';
import { diagram as inferenceDiagram } from '../src/lessons/llm-inference-serving/diagram';
import inferenceEn from '../content/llm-inference-serving/en.json' with { type: 'json' };
import * as powerbi from '../src/lessons/power-bi/sim';
import { beginner as powerbiBeginner } from '../src/lessons/power-bi/beginner';
import { diagram as powerbiDiagram } from '../src/lessons/power-bi/diagram';
import powerbiEn from '../content/power-bi/en.json' with { type: 'json' };
import * as spark from '../src/lessons/spark/sim';
import { beginner as sparkBeginner } from '../src/lessons/spark/beginner';
import { diagram as sparkDiagram } from '../src/lessons/spark/diagram';
import sparkEn from '../content/spark/en.json' with { type: 'json' };
import * as jenkins from '../src/lessons/jenkins/sim';
import { beginner as jenkinsBeginner } from '../src/lessons/jenkins/beginner';
import { diagram as jenkinsDiagram } from '../src/lessons/jenkins/diagram';
import jenkinsEn from '../content/jenkins/en.json' with { type: 'json' };
import * as cypress from '../src/lessons/cypress/sim';
import { beginner as cypressBeginner } from '../src/lessons/cypress/beginner';
import { diagram as cypressDiagram } from '../src/lessons/cypress/diagram';
import cypressEn from '../content/cypress/en.json' with { type: 'json' };
import * as selenium from '../src/lessons/selenium/sim';
import { beginner as seleniumBeginner } from '../src/lessons/selenium/beginner';
import { diagram as seleniumDiagram } from '../src/lessons/selenium/diagram';
import seleniumEn from '../content/selenium/en.json' with { type: 'json' };
import type { DiagramConfig } from '../src/engine/types';
import type { PanelModel } from '../src/lesson-kit/model';
import * as linuxFilesystemPaths from '../src/lessons/linux-filesystem-paths/sim';
import { beginner as linuxFilesystemPathsBeginner } from '../src/lessons/linux-filesystem-paths/beginner';
import { diagram as linuxFilesystemPathsDiagram } from '../src/lessons/linux-filesystem-paths/diagram';
import linuxFilesystemPathsEn from '../content/linux-filesystem-paths/en.json' with { type: 'json' };
import * as gitCommitsHistory from '../src/lessons/git-commits-history/sim';
import { beginner as gitCommitsHistoryBeginner } from '../src/lessons/git-commits-history/beginner';
import { diagram as gitCommitsHistoryDiagram } from '../src/lessons/git-commits-history/diagram';
import gitCommitsHistoryEn from '../content/git-commits-history/en.json' with { type: 'json' };
import * as sqlTablesJoins from '../src/lessons/sql-tables-joins/sim';
import { beginner as sqlTablesJoinsBeginner } from '../src/lessons/sql-tables-joins/beginner';
import { diagram as sqlTablesJoinsDiagram } from '../src/lessons/sql-tables-joins/diagram';
import sqlTablesJoinsEn from '../content/sql-tables-joins/en.json' with { type: 'json' };
import * as linuxUsersPermissions from '../src/lessons/linux-users-permissions/sim';
import { beginner as linuxUsersPermissionsBeginner } from '../src/lessons/linux-users-permissions/beginner';
import { diagram as linuxUsersPermissionsDiagram } from '../src/lessons/linux-users-permissions/diagram';
import linuxUsersPermissionsEn from '../content/linux-users-permissions/en.json' with { type: 'json' };
import * as gitBranchesMerging from '../src/lessons/git-branches-merging/sim';
import { beginner as gitBranchesMergingBeginner } from '../src/lessons/git-branches-merging/beginner';
import { diagram as gitBranchesMergingDiagram } from '../src/lessons/git-branches-merging/diagram';
import gitBranchesMergingEn from '../content/git-branches-merging/en.json' with { type: 'json' };
import * as sqlIndexesQueryPlans from '../src/lessons/sql-indexes-query-plans/sim';
import { beginner as sqlIndexesQueryPlansBeginner } from '../src/lessons/sql-indexes-query-plans/beginner';
import { diagram as sqlIndexesQueryPlansDiagram } from '../src/lessons/sql-indexes-query-plans/diagram';
import sqlIndexesQueryPlansEn from '../content/sql-indexes-query-plans/en.json' with { type: 'json' };
import * as linuxProcessesSignals from '../src/lessons/linux-processes-signals/sim';
import { beginner as linuxProcessesSignalsBeginner } from '../src/lessons/linux-processes-signals/beginner';
import { diagram as linuxProcessesSignalsDiagram } from '../src/lessons/linux-processes-signals/diagram';
import linuxProcessesSignalsEn from '../content/linux-processes-signals/en.json' with { type: 'json' };
import * as linuxServicesLogs from '../src/lessons/linux-services-logs/sim';
import { beginner as linuxServicesLogsBeginner } from '../src/lessons/linux-services-logs/beginner';
import { diagram as linuxServicesLogsDiagram } from '../src/lessons/linux-services-logs/diagram';
import linuxServicesLogsEn from '../content/linux-services-logs/en.json' with { type: 'json' };
import * as linuxResourceTroubleshooting from '../src/lessons/linux-resource-troubleshooting/sim';
import { beginner as linuxResourceTroubleshootingBeginner } from '../src/lessons/linux-resource-troubleshooting/beginner';
import { diagram as linuxResourceTroubleshootingDiagram } from '../src/lessons/linux-resource-troubleshooting/diagram';
import linuxResourceTroubleshootingEn from '../content/linux-resource-troubleshooting/en.json' with { type: 'json' };
import * as gitMergeConflicts from '../src/lessons/git-merge-conflicts/sim';
import { beginner as gitMergeConflictsBeginner } from '../src/lessons/git-merge-conflicts/beginner';
import { diagram as gitMergeConflictsDiagram } from '../src/lessons/git-merge-conflicts/diagram';
import gitMergeConflictsEn from '../content/git-merge-conflicts/en.json' with { type: 'json' };
import * as gitRebaseCherryPickRevert from '../src/lessons/git-rebase-cherry-pick-revert/sim';
import { beginner as gitRebaseCherryPickRevertBeginner } from '../src/lessons/git-rebase-cherry-pick-revert/beginner';
import { diagram as gitRebaseCherryPickRevertDiagram } from '../src/lessons/git-rebase-cherry-pick-revert/diagram';
import gitRebaseCherryPickRevertEn from '../content/git-rebase-cherry-pick-revert/en.json' with { type: 'json' };
import * as gitPullRequests from '../src/lessons/git-pull-requests/sim';
import { beginner as gitPullRequestsBeginner } from '../src/lessons/git-pull-requests/beginner';
import { diagram as gitPullRequestsDiagram } from '../src/lessons/git-pull-requests/diagram';
import gitPullRequestsEn from '../content/git-pull-requests/en.json' with { type: 'json' };
import * as sqlTransactionsAcid from '../src/lessons/sql-transactions-acid/sim';
import { beginner as sqlTransactionsAcidBeginner } from '../src/lessons/sql-transactions-acid/beginner';
import { diagram as sqlTransactionsAcidDiagram } from '../src/lessons/sql-transactions-acid/diagram';
import sqlTransactionsAcidEn from '../content/sql-transactions-acid/en.json' with { type: 'json' };
import * as sqlLocksDeadlocks from '../src/lessons/sql-locks-deadlocks/sim';
import { beginner as sqlLocksDeadlocksBeginner } from '../src/lessons/sql-locks-deadlocks/beginner';
import { diagram as sqlLocksDeadlocksDiagram } from '../src/lessons/sql-locks-deadlocks/diagram';
import sqlLocksDeadlocksEn from '../content/sql-locks-deadlocks/en.json' with { type: 'json' };
import * as sqlReplicationSharding from '../src/lessons/sql-replication-sharding/sim';
import { beginner as sqlReplicationShardingBeginner } from '../src/lessons/sql-replication-sharding/beginner';
import { diagram as sqlReplicationShardingDiagram } from '../src/lessons/sql-replication-sharding/diagram';
import sqlReplicationShardingEn from '../content/sql-replication-sharding/en.json' with { type: 'json' };
import * as controlFlowFunctions from '../src/lessons/control-flow-functions/sim';
import { beginner as controlFlowFunctionsBeginner } from '../src/lessons/control-flow-functions/beginner';
import { diagram as controlFlowFunctionsDiagram } from '../src/lessons/control-flow-functions/diagram';
import controlFlowFunctionsEn from '../content/control-flow-functions/en.json' with { type: 'json' };
import * as exceptionsErrorHandling from '../src/lessons/exceptions-error-handling/sim';
import { beginner as exceptionsErrorHandlingBeginner } from '../src/lessons/exceptions-error-handling/beginner';
import { diagram as exceptionsErrorHandlingDiagram } from '../src/lessons/exceptions-error-handling/diagram';
import exceptionsErrorHandlingEn from '../content/exceptions-error-handling/en.json' with { type: 'json' };
import * as asyncProgramming from '../src/lessons/async-programming/sim';
import { beginner as asyncProgrammingBeginner } from '../src/lessons/async-programming/beginner';
import { diagram as asyncProgrammingDiagram } from '../src/lessons/async-programming/diagram';
import asyncProgrammingEn from '../content/async-programming/en.json' with { type: 'json' };
import * as concurrencyThreads from '../src/lessons/concurrency-threads/sim';
import { beginner as concurrencyThreadsBeginner } from '../src/lessons/concurrency-threads/beginner';
import { diagram as concurrencyThreadsDiagram } from '../src/lessons/concurrency-threads/diagram';
import concurrencyThreadsEn from '../content/concurrency-threads/en.json' with { type: 'json' };
import * as ipSubnets from '../src/lessons/ip-subnets/sim';
import { beginner as ipSubnetsBeginner } from '../src/lessons/ip-subnets/beginner';
import { diagram as ipSubnetsDiagram } from '../src/lessons/ip-subnets/diagram';
import ipSubnetsEn from '../content/ip-subnets/en.json' with { type: 'json' };
import * as tcpUdp from '../src/lessons/tcp-udp/sim';
import { beginner as tcpUdpBeginner } from '../src/lessons/tcp-udp/beginner';
import { diagram as tcpUdpDiagram } from '../src/lessons/tcp-udp/diagram';
import tcpUdpEn from '../content/tcp-udp/en.json' with { type: 'json' };
import * as tlsHttps from '../src/lessons/tls-https/sim';
import { beginner as tlsHttpsBeginner } from '../src/lessons/tls-https/beginner';
import { diagram as tlsHttpsDiagram } from '../src/lessons/tls-https/diagram';
import tlsHttpsEn from '../content/tls-https/en.json' with { type: 'json' };
import * as reverseProxyNat from '../src/lessons/reverse-proxy-nat/sim';
import { beginner as reverseProxyNatBeginner } from '../src/lessons/reverse-proxy-nat/beginner';
import { diagram as reverseProxyNatDiagram } from '../src/lessons/reverse-proxy-nat/diagram';
import reverseProxyNatEn from '../content/reverse-proxy-nat/en.json' with { type: 'json' };
import * as networkTroubleshooting from '../src/lessons/network-troubleshooting/sim';
import { beginner as networkTroubleshootingBeginner } from '../src/lessons/network-troubleshooting/beginner';
import { diagram as networkTroubleshootingDiagram } from '../src/lessons/network-troubleshooting/diagram';
import networkTroubleshootingEn from '../content/network-troubleshooting/en.json' with { type: 'json' };
import * as defectLifecycle from '../src/lessons/defect-lifecycle/sim';
import { beginner as defectLifecycleBeginner } from '../src/lessons/defect-lifecycle/beginner';
import { diagram as defectLifecycleDiagram } from '../src/lessons/defect-lifecycle/diagram';
import defectLifecycleEn from '../content/defect-lifecycle/en.json' with { type: 'json' };
import * as testingLlmRag from '../src/lessons/testing-llm-rag/sim';
import { beginner as testingLlmRagBeginner } from '../src/lessons/testing-llm-rag/beginner';
import { diagram as testingLlmRagDiagram } from '../src/lessons/testing-llm-rag/diagram';
import testingLlmRagEn from '../content/testing-llm-rag/en.json' with { type: 'json' };
import * as apiAuth from '../src/lessons/api-auth/sim';
import { beginner as apiAuthBeginner } from '../src/lessons/api-auth/beginner';
import { diagram as apiAuthDiagram } from '../src/lessons/api-auth/diagram';
import apiAuthEn from '../content/api-auth/en.json' with { type: 'json' };
import * as restGraphqlGrpc from '../src/lessons/rest-graphql-grpc/sim';
import { beginner as restGraphqlGrpcBeginner } from '../src/lessons/rest-graphql-grpc/beginner';
import { diagram as restGraphqlGrpcDiagram } from '../src/lessons/rest-graphql-grpc/diagram';
import restGraphqlGrpcEn from '../content/rest-graphql-grpc/en.json' with { type: 'json' };
import * as cachingCdns from '../src/lessons/caching-cdns/sim';
import { beginner as cachingCdnsBeginner } from '../src/lessons/caching-cdns/beginner';
import { diagram as cachingCdnsDiagram } from '../src/lessons/caching-cdns/diagram';
import cachingCdnsEn from '../content/caching-cdns/en.json' with { type: 'json' };
import * as replicationConsistency from '../src/lessons/replication-consistency/sim';
import { beginner as replicationConsistencyBeginner } from '../src/lessons/replication-consistency/beginner';
import { diagram as replicationConsistencyDiagram } from '../src/lessons/replication-consistency/diagram';
import replicationConsistencyEn from '../content/replication-consistency/en.json' with { type: 'json' };
import * as rateLimiting from '../src/lessons/rate-limiting/sim';
import { beginner as rateLimitingBeginner } from '../src/lessons/rate-limiting/beginner';
import { diagram as rateLimitingDiagram } from '../src/lessons/rate-limiting/diagram';
import rateLimitingEn from '../content/rate-limiting/en.json' with { type: 'json' };
import * as messageQueues from '../src/lessons/message-queues/sim';
import { beginner as messageQueuesBeginner } from '../src/lessons/message-queues/beginner';
import { diagram as messageQueuesDiagram } from '../src/lessons/message-queues/diagram';
import messageQueuesEn from '../content/message-queues/en.json' with { type: 'json' };
import * as dockerVolumesNetworking from '../src/lessons/docker-volumes-networking/sim';
import { beginner as dockerVolumesNetworkingBeginner } from '../src/lessons/docker-volumes-networking/beginner';
import { diagram as dockerVolumesNetworkingDiagram } from '../src/lessons/docker-volumes-networking/diagram';
import dockerVolumesNetworkingEn from '../content/docker-volumes-networking/en.json' with { type: 'json' };
import * as multiStageBuilds from '../src/lessons/multi-stage-builds/sim';
import { beginner as multiStageBuildsBeginner } from '../src/lessons/multi-stage-builds/beginner';
import { diagram as multiStageBuildsDiagram } from '../src/lessons/multi-stage-builds/diagram';
import multiStageBuildsEn from '../content/multi-stage-builds/en.json' with { type: 'json' };
import * as containerSecurity from '../src/lessons/container-security/sim';
import { beginner as containerSecurityBeginner } from '../src/lessons/container-security/beginner';
import { diagram as containerSecurityDiagram } from '../src/lessons/container-security/diagram';
import containerSecurityEn from '../content/container-security/en.json' with { type: 'json' };
import * as rbacNetworkPolicies from '../src/lessons/rbac-network-policies/sim';
import { beginner as rbacNetworkPoliciesBeginner } from '../src/lessons/rbac-network-policies/beginner';
import { diagram as rbacNetworkPoliciesDiagram } from '../src/lessons/rbac-network-policies/diagram';
import rbacNetworkPoliciesEn from '../content/rbac-network-policies/en.json' with { type: 'json' };
import * as vpcSubnetsSecurityGroups from '../src/lessons/vpc-subnets-security-groups/sim';
import { beginner as vpcSubnetsSecurityGroupsBeginner } from '../src/lessons/vpc-subnets-security-groups/beginner';
import { diagram as vpcSubnetsSecurityGroupsDiagram } from '../src/lessons/vpc-subnets-security-groups/diagram';
import vpcSubnetsSecurityGroupsEn from '../content/vpc-subnets-security-groups/en.json' with { type: 'json' };
import * as cloudStorageTypes from '../src/lessons/cloud-storage-types/sim';
import { beginner as cloudStorageTypesBeginner } from '../src/lessons/cloud-storage-types/beginner';
import { diagram as cloudStorageTypesDiagram } from '../src/lessons/cloud-storage-types/diagram';
import cloudStorageTypesEn from '../content/cloud-storage-types/en.json' with { type: 'json' };
import * as haDisasterRecovery from '../src/lessons/ha-disaster-recovery/sim';
import { beginner as haDisasterRecoveryBeginner } from '../src/lessons/ha-disaster-recovery/beginner';
import { diagram as haDisasterRecoveryDiagram } from '../src/lessons/ha-disaster-recovery/diagram';
import haDisasterRecoveryEn from '../content/ha-disaster-recovery/en.json' with { type: 'json' };
import * as cloudCostOptimisation from '../src/lessons/cloud-cost-optimisation/sim';
import { beginner as cloudCostOptimisationBeginner } from '../src/lessons/cloud-cost-optimisation/beginner';
import { diagram as cloudCostOptimisationDiagram } from '../src/lessons/cloud-cost-optimisation/diagram';
import cloudCostOptimisationEn from '../content/cloud-cost-optimisation/en.json' with { type: 'json' };
import * as terraformModulesVariables from '../src/lessons/terraform-modules-variables/sim';
import { beginner as terraformModulesVariablesBeginner } from '../src/lessons/terraform-modules-variables/beginner';
import { diagram as terraformModulesVariablesDiagram } from '../src/lessons/terraform-modules-variables/diagram';
import terraformModulesVariablesEn from '../content/terraform-modules-variables/en.json' with { type: 'json' };
import * as infrastructureDrift from '../src/lessons/infrastructure-drift/sim';
import { beginner as infrastructureDriftBeginner } from '../src/lessons/infrastructure-drift/beginner';
import { diagram as infrastructureDriftDiagram } from '../src/lessons/infrastructure-drift/diagram';
import infrastructureDriftEn from '../content/infrastructure-drift/en.json' with { type: 'json' };
import * as ansibleConfigManagement from '../src/lessons/ansible-config-management/sim';
import { beginner as ansibleConfigManagementBeginner } from '../src/lessons/ansible-config-management/beginner';
import { diagram as ansibleConfigManagementDiagram } from '../src/lessons/ansible-config-management/diagram';
import ansibleConfigManagementEn from '../content/ansible-config-management/en.json' with { type: 'json' };
import * as artifactsRegistries from '../src/lessons/artifacts-registries/sim';
import { beginner as artifactsRegistriesBeginner } from '../src/lessons/artifacts-registries/beginner';
import { diagram as artifactsRegistriesDiagram } from '../src/lessons/artifacts-registries/diagram';
import artifactsRegistriesEn from '../content/artifacts-registries/en.json' with { type: 'json' };
import * as gitopsArgocd from '../src/lessons/gitops-argocd/sim';
import { beginner as gitopsArgocdBeginner } from '../src/lessons/gitops-argocd/beginner';
import { diagram as gitopsArgocdDiagram } from '../src/lessons/gitops-argocd/diagram';
import gitopsArgocdEn from '../content/gitops-argocd/en.json' with { type: 'json' };
import * as pipelineSecurity from '../src/lessons/pipeline-security/sim';
import { beginner as pipelineSecurityBeginner } from '../src/lessons/pipeline-security/beginner';
import { diagram as pipelineSecurityDiagram } from '../src/lessons/pipeline-security/diagram';
import pipelineSecurityEn from '../content/pipeline-security/en.json' with { type: 'json' };
import * as kafkaTopicsPartitions from '../src/lessons/kafka-topics-partitions/sim';
import { beginner as kafkaTopicsPartitionsBeginner } from '../src/lessons/kafka-topics-partitions/beginner';
import { diagram as kafkaTopicsPartitionsDiagram } from '../src/lessons/kafka-topics-partitions/diagram';
import kafkaTopicsPartitionsEn from '../content/kafka-topics-partitions/en.json' with { type: 'json' };
import * as kafkaConsumerGroups from '../src/lessons/kafka-consumer-groups/sim';
import { beginner as kafkaConsumerGroupsBeginner } from '../src/lessons/kafka-consumer-groups/beginner';
import { diagram as kafkaConsumerGroupsDiagram } from '../src/lessons/kafka-consumer-groups/diagram';
import kafkaConsumerGroupsEn from '../content/kafka-consumer-groups/en.json' with { type: 'json' };
import * as kafkaConsumerLag from '../src/lessons/kafka-consumer-lag/sim';
import { beginner as kafkaConsumerLagBeginner } from '../src/lessons/kafka-consumer-lag/beginner';
import { diagram as kafkaConsumerLagDiagram } from '../src/lessons/kafka-consumer-lag/diagram';
import kafkaConsumerLagEn from '../content/kafka-consumer-lag/en.json' with { type: 'json' };
import * as kafkaDeliveryGuarantees from '../src/lessons/kafka-delivery-guarantees/sim';
import { beginner as kafkaDeliveryGuaranteesBeginner } from '../src/lessons/kafka-delivery-guarantees/beginner';
import { diagram as kafkaDeliveryGuaranteesDiagram } from '../src/lessons/kafka-delivery-guarantees/diagram';
import kafkaDeliveryGuaranteesEn from '../content/kafka-delivery-guarantees/en.json' with { type: 'json' };
import * as etlVsElt from '../src/lessons/etl-vs-elt/sim';
import { beginner as etlVsEltBeginner } from '../src/lessons/etl-vs-elt/beginner';
import { diagram as etlVsEltDiagram } from '../src/lessons/etl-vs-elt/diagram';
import etlVsEltEn from '../content/etl-vs-elt/en.json' with { type: 'json' };
import * as batchVsStream from '../src/lessons/batch-vs-stream/sim';
import { beginner as batchVsStreamBeginner } from '../src/lessons/batch-vs-stream/beginner';
import { diagram as batchVsStreamDiagram } from '../src/lessons/batch-vs-stream/diagram';
import batchVsStreamEn from '../content/batch-vs-stream/en.json' with { type: 'json' };
import * as dataLakesWarehouses from '../src/lessons/data-lakes-warehouses/sim';
import { beginner as dataLakesWarehousesBeginner } from '../src/lessons/data-lakes-warehouses/beginner';
import { diagram as dataLakesWarehousesDiagram } from '../src/lessons/data-lakes-warehouses/diagram';
import dataLakesWarehousesEn from '../content/data-lakes-warehouses/en.json' with { type: 'json' };
import * as dataQualityLineage from '../src/lessons/data-quality-lineage/sim';
import { beginner as dataQualityLineageBeginner } from '../src/lessons/data-quality-lineage/beginner';
import { diagram as dataQualityLineageDiagram } from '../src/lessons/data-quality-lineage/diagram';
import dataQualityLineageEn from '../content/data-quality-lineage/en.json' with { type: 'json' };
import * as attentionTransformers from '../src/lessons/attention-transformers/sim';
import { beginner as attentionTransformersBeginner } from '../src/lessons/attention-transformers/beginner';
import { diagram as attentionTransformersDiagram } from '../src/lessons/attention-transformers/diagram';
import attentionTransformersEn from '../content/attention-transformers/en.json' with { type: 'json' };
import * as hashingVsEncryption from '../src/lessons/hashing-vs-encryption/sim';
import { beginner as hashingVsEncryptionBeginner } from '../src/lessons/hashing-vs-encryption/beginner';
import { diagram as hashingVsEncryptionDiagram } from '../src/lessons/hashing-vs-encryption/diagram';
import hashingVsEncryptionEn from '../content/hashing-vs-encryption/en.json' with { type: 'json' };
import * as authnVsAuthz from '../src/lessons/authn-vs-authz/sim';
import { beginner as authnVsAuthzBeginner } from '../src/lessons/authn-vs-authz/beginner';
import { diagram as authnVsAuthzDiagram } from '../src/lessons/authn-vs-authz/diagram';
import authnVsAuthzEn from '../content/authn-vs-authz/en.json' with { type: 'json' };
import * as webVulnerabilities from '../src/lessons/web-vulnerabilities/sim';
import { beginner as webVulnerabilitiesBeginner } from '../src/lessons/web-vulnerabilities/beginner';
import { diagram as webVulnerabilitiesDiagram } from '../src/lessons/web-vulnerabilities/diagram';
import webVulnerabilitiesEn from '../content/web-vulnerabilities/en.json' with { type: 'json' };
import * as certificatesTls from '../src/lessons/certificates-tls/sim';
import { beginner as certificatesTlsBeginner } from '../src/lessons/certificates-tls/beginner';
import { diagram as certificatesTlsDiagram } from '../src/lessons/certificates-tls/diagram';
import certificatesTlsEn from '../content/certificates-tls/en.json' with { type: 'json' };
import * as secretsManagement from '../src/lessons/secrets-management/sim';
import { beginner as secretsManagementBeginner } from '../src/lessons/secrets-management/beginner';
import { diagram as secretsManagementDiagram } from '../src/lessons/secrets-management/diagram';
import secretsManagementEn from '../content/secrets-management/en.json' with { type: 'json' };
import * as supplyChainSecurity from '../src/lessons/supply-chain-security/sim';
import { beginner as supplyChainSecurityBeginner } from '../src/lessons/supply-chain-security/beginner';
import { diagram as supplyChainSecurityDiagram } from '../src/lessons/supply-chain-security/diagram';
import supplyChainSecurityEn from '../content/supply-chain-security/en.json' with { type: 'json' };
import * as requirementsAcceptanceCriteria from '../src/lessons/requirements-acceptance-criteria/sim';
import { beginner as requirementsAcceptanceCriteriaBeginner } from '../src/lessons/requirements-acceptance-criteria/beginner';
import { diagram as requirementsAcceptanceCriteriaDiagram } from '../src/lessons/requirements-acceptance-criteria/diagram';
import requirementsAcceptanceCriteriaEn from '../content/requirements-acceptance-criteria/en.json' with { type: 'json' };
import * as howBrowsersRender from '../src/lessons/how-browsers-render/sim';
import { beginner as howBrowsersRenderBeginner } from '../src/lessons/how-browsers-render/beginner';
import { diagram as howBrowsersRenderDiagram } from '../src/lessons/how-browsers-render/diagram';
import howBrowsersRenderEn from '../content/how-browsers-render/en.json' with { type: 'json' };
import * as webAccessibilityTesting from '../src/lessons/web-accessibility-testing/sim';
import { beginner as webAccessibilityTestingBeginner } from '../src/lessons/web-accessibility-testing/beginner';
import { diagram as webAccessibilityTestingDiagram } from '../src/lessons/web-accessibility-testing/diagram';
import webAccessibilityTestingEn from '../content/web-accessibility-testing/en.json' with { type: 'json' };
import * as performanceLoadTesting from '../src/lessons/performance-load-testing/sim';
import { beginner as performanceLoadTestingBeginner } from '../src/lessons/performance-load-testing/beginner';
import { diagram as performanceLoadTestingDiagram } from '../src/lessons/performance-load-testing/diagram';
import performanceLoadTestingEn from '../content/performance-load-testing/en.json' with { type: 'json' };
import * as componentsAndState from '../src/lessons/components-and-state/sim';
import { beginner as componentsAndStateBeginner } from '../src/lessons/components-and-state/beginner';
import { diagram as componentsAndStateDiagram } from '../src/lessons/components-and-state/diagram';
import componentsAndStateEn from '../content/components-and-state/en.json' with { type: 'json' };
import * as mobileAppLifecycle from '../src/lessons/mobile-app-lifecycle/sim';
import { beginner as mobileAppLifecycleBeginner } from '../src/lessons/mobile-app-lifecycle/beginner';
import { diagram as mobileAppLifecycleDiagram } from '../src/lessons/mobile-app-lifecycle/diagram';
import mobileAppLifecycleEn from '../content/mobile-app-lifecycle/en.json' with { type: 'json' };
import * as dataModellingNormalisation from '../src/lessons/data-modelling-normalisation/sim';
import { beginner as dataModellingNormalisationBeginner } from '../src/lessons/data-modelling-normalisation/beginner';
import { diagram as dataModellingNormalisationDiagram } from '../src/lessons/data-modelling-normalisation/diagram';
import dataModellingNormalisationEn from '../content/data-modelling-normalisation/en.json' with { type: 'json' };
import * as routingVlans from '../src/lessons/routing-vlans/sim';
import { beginner as routingVlansBeginner } from '../src/lessons/routing-vlans/beginner';
import { diagram as routingVlansDiagram } from '../src/lessons/routing-vlans/diagram';
import routingVlansEn from '../content/routing-vlans/en.json' with { type: 'json' };
import * as threatDetectionSiem from '../src/lessons/threat-detection-siem/sim';
import { beginner as threatDetectionSiemBeginner } from '../src/lessons/threat-detection-siem/beginner';
import { diagram as threatDetectionSiemDiagram } from '../src/lessons/threat-detection-siem/diagram';
import threatDetectionSiemEn from '../content/threat-detection-siem/en.json' with { type: 'json' };
import * as webhooksIntegrations from '../src/lessons/webhooks-integrations/sim';
import { beginner as webhooksIntegrationsBeginner } from '../src/lessons/webhooks-integrations/beginner';
import { diagram as webhooksIntegrationsDiagram } from '../src/lessons/webhooks-integrations/diagram';
import webhooksIntegrationsEn from '../content/webhooks-integrations/en.json' with { type: 'json' };
import * as architectureDecisions from '../src/lessons/architecture-decisions/sim';
import { beginner as architectureDecisionsBeginner } from '../src/lessons/architecture-decisions/beginner';
import { diagram as architectureDecisionsDiagram } from '../src/lessons/architecture-decisions/diagram';
import architectureDecisionsEn from '../content/architecture-decisions/en.json' with { type: 'json' };
import * as mlTrainingOverfitting from '../src/lessons/ml-training-overfitting/sim';
import { beginner as mlTrainingOverfittingBeginner } from '../src/lessons/ml-training-overfitting/beginner';
import { diagram as mlTrainingOverfittingDiagram } from '../src/lessons/ml-training-overfitting/diagram';
import mlTrainingOverfittingEn from '../content/ml-training-overfitting/en.json' with { type: 'json' };
import * as neuralNetworksGradientDescent from '../src/lessons/neural-networks-gradient-descent/sim';
import { beginner as neuralNetworksGradientDescentBeginner } from '../src/lessons/neural-networks-gradient-descent/beginner';
import { diagram as neuralNetworksGradientDescentDiagram } from '../src/lessons/neural-networks-gradient-descent/diagram';
import neuralNetworksGradientDescentEn from '../content/neural-networks-gradient-descent/en.json' with { type: 'json' };
import * as mlopsModelDrift from '../src/lessons/mlops-model-drift/sim';
import { beginner as mlopsModelDriftBeginner } from '../src/lessons/mlops-model-drift/beginner';
import { diagram as mlopsModelDriftDiagram } from '../src/lessons/mlops-model-drift/diagram';
import mlopsModelDriftEn from '../content/mlops-model-drift/en.json' with { type: 'json' };
import * as llmProductionCostLatency from '../src/lessons/llm-production-cost-latency/sim';
import { beginner as llmProductionCostLatencyBeginner } from '../src/lessons/llm-production-cost-latency/beginner';
import { diagram as llmProductionCostLatencyDiagram } from '../src/lessons/llm-production-cost-latency/diagram';
import llmProductionCostLatencyEn from '../content/llm-production-cost-latency/en.json' with { type: 'json' };
import * as podsDeployments from '../src/lessons/pods-deployments/sim';
import { beginner as podsDeploymentsBeginner } from '../src/lessons/pods-deployments/beginner';
import { diagram as podsDeploymentsDiagram } from '../src/lessons/pods-deployments/diagram';
import podsDeploymentsEn from '../content/pods-deployments/en.json' with { type: 'json' };
import * as variablesTypesMemory from '../src/lessons/variables-types-memory/sim';
import { beginner as variablesTypesMemoryBeginner } from '../src/lessons/variables-types-memory/beginner';
import { diagram as variablesTypesMemoryDiagram } from '../src/lessons/variables-types-memory/diagram';
import variablesTypesMemoryEn from '../content/variables-types-memory/en.json' with { type: 'json' };
import * as terraformPlanApply from '../src/lessons/terraform-plan-apply/sim';
import { beginner as terraformPlanApplyBeginner } from '../src/lessons/terraform-plan-apply/beginner';
import { diagram as terraformPlanApplyDiagram } from '../src/lessons/terraform-plan-apply/diagram';
import terraformPlanApplyEn from '../content/terraform-plan-apply/en.json' with { type: 'json' };
import * as probesRequestsLimits from '../src/lessons/probes-requests-limits/sim';
import { beginner as probesRequestsLimitsBeginner } from '../src/lessons/probes-requests-limits/beginner';
import { diagram as probesRequestsLimitsDiagram } from '../src/lessons/probes-requests-limits/diagram';
import probesRequestsLimitsEn from '../content/probes-requests-limits/en.json' with { type: 'json' };
import * as rollingUpdates from '../src/lessons/rolling-updates/sim';
import { beginner as rollingUpdatesBeginner } from '../src/lessons/rolling-updates/beginner';
import { diagram as rollingUpdatesDiagram } from '../src/lessons/rolling-updates/diagram';
import rollingUpdatesEn from '../content/rolling-updates/en.json' with { type: 'json' };
import * as canaryReleases from '../src/lessons/canary-releases/sim';
import { beginner as canaryReleasesBeginner } from '../src/lessons/canary-releases/beginner';
import { diagram as canaryReleasesDiagram } from '../src/lessons/canary-releases/diagram';
import canaryReleasesEn from '../content/canary-releases/en.json' with { type: 'json' };
import * as flakyTests from '../src/lessons/flaky-tests/sim';
import { beginner as flakyTestsBeginner } from '../src/lessons/flaky-tests/beginner';
import { diagram as flakyTestsDiagram } from '../src/lessons/flaky-tests/diagram';
import flakyTestsEn from '../content/flaky-tests/en.json' with { type: 'json' };
import * as structuredOutput from '../src/lessons/structured-output/sim';
import { beginner as structuredOutputBeginner } from '../src/lessons/structured-output/beginner';
import { diagram as structuredOutputDiagram } from '../src/lessons/structured-output/diagram';
import structuredOutputEn from '../content/structured-output/en.json' with { type: 'json' };
import * as retriesCircuitBreakers from '../src/lessons/retries-circuit-breakers/sim';
import { beginner as retriesCircuitBreakersBeginner } from '../src/lessons/retries-circuit-breakers/beginner';
import { diagram as retriesCircuitBreakersDiagram } from '../src/lessons/retries-circuit-breakers/diagram';
import retriesCircuitBreakersEn from '../content/retries-circuit-breakers/en.json' with { type: 'json' };
import * as regionsAvailabilityZones from '../src/lessons/regions-availability-zones/sim';
import { beginner as regionsAvailabilityZonesBeginner } from '../src/lessons/regions-availability-zones/beginner';
import { diagram as regionsAvailabilityZonesDiagram } from '../src/lessons/regions-availability-zones/diagram';
import regionsAvailabilityZonesEn from '../content/regions-availability-zones/en.json' with { type: 'json' };
import * as horizontalPodAutoscaler from '../src/lessons/horizontal-pod-autoscaler/sim';
import { beginner as horizontalPodAutoscalerBeginner } from '../src/lessons/horizontal-pod-autoscaler/beginner';
import { diagram as horizontalPodAutoscalerDiagram } from '../src/lessons/horizontal-pod-autoscaler/diagram';
import horizontalPodAutoscalerEn from '../content/horizontal-pod-autoscaler/en.json' with { type: 'json' };
import * as aiGuardrails from '../src/lessons/ai-guardrails/sim';
import { beginner as aiGuardrailsBeginner } from '../src/lessons/ai-guardrails/beginner';
import { diagram as aiGuardrailsDiagram } from '../src/lessons/ai-guardrails/diagram';
import aiGuardrailsEn from '../content/ai-guardrails/en.json' with { type: 'json' };
import * as ciPipelines from '../src/lessons/ci-pipelines/sim';
import { beginner as ciPipelinesBeginner } from '../src/lessons/ci-pipelines/beginner';
import { diagram as ciPipelinesDiagram } from '../src/lessons/ci-pipelines/diagram';
import ciPipelinesEn from '../content/ci-pipelines/en.json' with { type: 'json' };
import * as testDesignTechniques from '../src/lessons/test-design-techniques/sim';
import { beginner as testDesignTechniquesBeginner } from '../src/lessons/test-design-techniques/beginner';
import { diagram as testDesignTechniquesDiagram } from '../src/lessons/test-design-techniques/diagram';
import testDesignTechniquesEn from '../content/test-design-techniques/en.json' with { type: 'json' };
import * as httpMethodsStatusCodes from '../src/lessons/http-methods-status-codes/sim';
import { beginner as httpMethodsStatusCodesBeginner } from '../src/lessons/http-methods-status-codes/beginner';
import { diagram as httpMethodsStatusCodesDiagram } from '../src/lessons/http-methods-status-codes/diagram';
import httpMethodsStatusCodesEn from '../content/http-methods-status-codes/en.json' with { type: 'json' };
import * as identityAccessManagement from '../src/lessons/identity-access-management/sim';
import { beginner as identityAccessManagementBeginner } from '../src/lessons/identity-access-management/beginner';
import { diagram as identityAccessManagementDiagram } from '../src/lessons/identity-access-management/diagram';
import identityAccessManagementEn from '../content/identity-access-management/en.json' with { type: 'json' };
import * as dockerfileLayers from '../src/lessons/dockerfile-layers/sim';
import { beginner as dockerfileLayersBeginner } from '../src/lessons/dockerfile-layers/beginner';
import { diagram as dockerfileLayersDiagram } from '../src/lessons/dockerfile-layers/diagram';
import dockerfileLayersEn from '../content/dockerfile-layers/en.json' with { type: 'json' };
import * as playwrightPageObjects from '../src/lessons/playwright-page-objects/sim';
import { beginner as playwrightPageObjectsBeginner } from '../src/lessons/playwright-page-objects/beginner';
import { diagram as playwrightPageObjectsDiagram } from '../src/lessons/playwright-page-objects/diagram';
import playwrightPageObjectsEn from '../content/playwright-page-objects/en.json' with { type: 'json' };
import * as servicesIngress from '../src/lessons/services-ingress/sim';
import { beginner as servicesIngressBeginner } from '../src/lessons/services-ingress/beginner';
import { diagram as servicesIngressDiagram } from '../src/lessons/services-ingress/diagram';
import servicesIngressEn from '../content/services-ingress/en.json' with { type: 'json' };
import * as tokenizationEmbeddings from '../src/lessons/tokenization-embeddings/sim';
import { beginner as tokenizationEmbeddingsBeginner } from '../src/lessons/tokenization-embeddings/beginner';
import { diagram as tokenizationEmbeddingsDiagram } from '../src/lessons/tokenization-embeddings/diagram';
import tokenizationEmbeddingsEn from '../content/tokenization-embeddings/en.json' with { type: 'json' };
import * as llmEvaluation from '../src/lessons/llm-evaluation/sim';
import { beginner as llmEvaluationBeginner } from '../src/lessons/llm-evaluation/beginner';
import { diagram as llmEvaluationDiagram } from '../src/lessons/llm-evaluation/diagram';
import llmEvaluationEn from '../content/llm-evaluation/en.json' with { type: 'json' };
import * as modelContextProtocol from '../src/lessons/model-context-protocol/sim';
import { beginner as modelContextProtocolBeginner } from '../src/lessons/model-context-protocol/beginner';
import { diagram as modelContextProtocolDiagram } from '../src/lessons/model-context-protocol/diagram';
import modelContextProtocolEn from '../content/model-context-protocol/en.json' with { type: 'json' };
import * as terraformStateLocking from '../src/lessons/terraform-state-locking/sim';
import { beginner as terraformStateLockingBeginner } from '../src/lessons/terraform-state-locking/beginner';
import { diagram as terraformStateLockingDiagram } from '../src/lessons/terraform-state-locking/diagram';
import terraformStateLockingEn from '../content/terraform-state-locking/en.json' with { type: 'json' };

export interface ModelLessonCase {
  id: string;
  content: { title: string; metaDescription: string; _meta: { lastReviewed: string }; interview: { question: string; answer: string }[]; strings: Record<string, string> };
  diagram: DiagramConfig;
  beginner?: DiagramConfig;
  panels: PanelModel[];
}

export const MODEL_LESSONS: ModelLessonCase[] = [
  { id: 'sampling-and-averages', content: samplingEn, diagram: samplingDiagram, beginner: samplingBeginner, panels: [sampling.EXPERIMENT, sampling.BREAK_IT] },
  { id: 'cleaning-order-data', content: cleaningEn, diagram: cleaningDiagram, beginner: cleaningBeginner, panels: [cleaning.EXPERIMENT, cleaning.BREAK_IT] },
  { id: 'churn-thresholds', content: churnEn, diagram: churnDiagram, beginner: churnBeginner, panels: [churn.EXPERIMENT, churn.BREAK_IT] },
  { id: 'ab-testing', content: abTestingEn, diagram: abTestingDiagram, beginner: abTestingBeginner, panels: [abTesting.EXPERIMENT, abTesting.BREAK_IT] },
  { id: 'array-operations', content: arrayOperationsEn, diagram: arrayOperationsDiagram, beginner: arrayOperationsBeginner, panels: [arrayOperations.EXPERIMENT, arrayOperations.BREAK_IT] },
  { id: 'binary-search-trees', content: binarySearchTreesEn, diagram: binarySearchTreesDiagram, beginner: binarySearchTreesBeginner, panels: [binarySearchTrees.EXPERIMENT, binarySearchTrees.BREAK_IT] },
  { id: 'graph-representations', content: graphRepresentationsEn, diagram: graphRepresentationsDiagram, beginner: graphRepresentationsBeginner, panels: [graphRepresentations.EXPERIMENT, graphRepresentations.BREAK_IT] },
  { id: 'priority-heaps', content: priorityHeapsEn, diagram: priorityHeapsDiagram, beginner: priorityHeapsBeginner, panels: [priorityHeaps.EXPERIMENT, priorityHeaps.BREAK_IT] },
  { id: 'search-complexity', content: searchComplexityEn, diagram: searchComplexityDiagram, beginner: searchComplexityBeginner, panels: [searchComplexity.EXPERIMENT, searchComplexity.BREAK_IT] },
  { id: 'sorting-algorithms', content: sortingAlgorithmsEn, diagram: sortingAlgorithmsDiagram, beginner: sortingAlgorithmsBeginner, panels: [sortingAlgorithms.EXPERIMENT, sortingAlgorithms.BREAK_IT] },
  { id: 'sliding-windows', content: slidingWindowsEn, diagram: slidingWindowsDiagram, beginner: slidingWindowsBeginner, panels: [slidingWindows.EXPERIMENT, slidingWindows.BREAK_IT] },
  { id: 'recursion-backtracking', content: recursionBacktrackingEn, diagram: recursionBacktrackingDiagram, beginner: recursionBacktrackingBeginner, panels: [recursionBacktracking.EXPERIMENT, recursionBacktracking.BREAK_IT] },
  { id: 'graph-traversal', content: graphTraversalEn, diagram: graphTraversalDiagram, beginner: graphTraversalBeginner, panels: [graphTraversal.EXPERIMENT, graphTraversal.BREAK_IT] },
  { id: 'dynamic-programming', content: dynamicProgrammingEn, diagram: dynamicProgrammingDiagram, beginner: dynamicProgrammingBeginner, panels: [dynamicProgramming.EXPERIMENT, dynamicProgramming.BREAK_IT] },
  { id: 'bits-and-qubits', content: bitsAndQubitsEn, diagram: bitsAndQubitsDiagram, beginner: bitsAndQubitsBeginner, panels: [bitsAndQubits.EXPERIMENT, bitsAndQubits.BREAK_IT] },
  { id: 'quantum-gates', content: quantumGatesEn, diagram: quantumGatesDiagram, beginner: quantumGatesBeginner, panels: [quantumGates.EXPERIMENT, quantumGates.BREAK_IT] },
  { id: 'quantum-interference', content: quantumInterferenceEn, diagram: quantumInterferenceDiagram, beginner: quantumInterferenceBeginner, panels: [quantumInterference.EXPERIMENT, quantumInterference.BREAK_IT] },
  { id: 'quantum-entanglement', content: quantumEntanglementEn, diagram: quantumEntanglementDiagram, beginner: quantumEntanglementBeginner, panels: [quantumEntanglement.EXPERIMENT, quantumEntanglement.BREAK_IT] },
  { id: 'quantum-noise', content: quantumNoiseEn, diagram: quantumNoiseDiagram, beginner: quantumNoiseBeginner, panels: [quantumNoise.EXPERIMENT, quantumNoise.BREAK_IT] },
  { id: 'quantum-algorithms', content: quantumAlgorithmsEn, diagram: quantumAlgorithmsDiagram, beginner: quantumAlgorithmsBeginner, panels: [quantumAlgorithms.EXPERIMENT, quantumAlgorithms.BREAK_IT] },
  { id: 'terraform-plan-apply', content: terraformPlanApplyEn, diagram: terraformPlanApplyDiagram, beginner: terraformPlanApplyBeginner, panels: [terraformPlanApply.EXPERIMENT, terraformPlanApply.BREAK_IT] },
  { id: 'probes-requests-limits', content: probesRequestsLimitsEn, diagram: probesRequestsLimitsDiagram, beginner: probesRequestsLimitsBeginner, panels: [probesRequestsLimits.EXPERIMENT, probesRequestsLimits.BREAK_IT] },
  { id: 'rolling-updates', content: rollingUpdatesEn, diagram: rollingUpdatesDiagram, beginner: rollingUpdatesBeginner, panels: [rollingUpdates.EXPERIMENT, rollingUpdates.BREAK_IT] },
  { id: 'canary-releases', content: canaryReleasesEn, diagram: canaryReleasesDiagram, beginner: canaryReleasesBeginner, panels: [canaryReleases.EXPERIMENT, canaryReleases.BREAK_IT] },
  { id: 'flaky-tests', content: flakyTestsEn, diagram: flakyTestsDiagram, beginner: flakyTestsBeginner, panels: [flakyTests.EXPERIMENT, flakyTests.BREAK_IT] },
  { id: 'structured-output', content: structuredOutputEn, diagram: structuredOutputDiagram, beginner: structuredOutputBeginner, panels: [structuredOutput.EXPERIMENT, structuredOutput.BREAK_IT] },
  { id: 'retries-circuit-breakers', content: retriesCircuitBreakersEn, diagram: retriesCircuitBreakersDiagram, beginner: retriesCircuitBreakersBeginner, panels: [retriesCircuitBreakers.EXPERIMENT, retriesCircuitBreakers.BREAK_IT] },
  { id: 'regions-availability-zones', content: regionsAvailabilityZonesEn, diagram: regionsAvailabilityZonesDiagram, beginner: regionsAvailabilityZonesBeginner, panels: [regionsAvailabilityZones.EXPERIMENT, regionsAvailabilityZones.BREAK_IT] },
  { id: 'horizontal-pod-autoscaler', content: horizontalPodAutoscalerEn, diagram: horizontalPodAutoscalerDiagram, beginner: horizontalPodAutoscalerBeginner, panels: [horizontalPodAutoscaler.EXPERIMENT, horizontalPodAutoscaler.BREAK_IT] },
  { id: 'ai-guardrails', content: aiGuardrailsEn, diagram: aiGuardrailsDiagram, beginner: aiGuardrailsBeginner, panels: [aiGuardrails.EXPERIMENT, aiGuardrails.BREAK_IT] },
  { id: 'ci-pipelines', content: ciPipelinesEn, diagram: ciPipelinesDiagram, beginner: ciPipelinesBeginner, panels: [ciPipelines.EXPERIMENT, ciPipelines.BREAK_IT] },
  { id: 'test-design-techniques', content: testDesignTechniquesEn, diagram: testDesignTechniquesDiagram, beginner: testDesignTechniquesBeginner, panels: [testDesignTechniques.EXPERIMENT, testDesignTechniques.BREAK_IT] },
  { id: 'http-methods-status-codes', content: httpMethodsStatusCodesEn, diagram: httpMethodsStatusCodesDiagram, beginner: httpMethodsStatusCodesBeginner, panels: [httpMethodsStatusCodes.EXPERIMENT, httpMethodsStatusCodes.BREAK_IT] },
  { id: 'identity-access-management', content: identityAccessManagementEn, diagram: identityAccessManagementDiagram, beginner: identityAccessManagementBeginner, panels: [identityAccessManagement.EXPERIMENT, identityAccessManagement.BREAK_IT] },
  { id: 'dockerfile-layers', content: dockerfileLayersEn, diagram: dockerfileLayersDiagram, beginner: dockerfileLayersBeginner, panels: [dockerfileLayers.EXPERIMENT, dockerfileLayers.BREAK_IT] },
  { id: 'playwright-page-objects', content: playwrightPageObjectsEn, diagram: playwrightPageObjectsDiagram, beginner: playwrightPageObjectsBeginner, panels: [playwrightPageObjects.EXPERIMENT, playwrightPageObjects.BREAK_IT] },
  { id: 'services-ingress', content: servicesIngressEn, diagram: servicesIngressDiagram, beginner: servicesIngressBeginner, panels: [servicesIngress.EXPERIMENT, servicesIngress.BREAK_IT] },
  { id: 'tokenization-embeddings', content: tokenizationEmbeddingsEn, diagram: tokenizationEmbeddingsDiagram, beginner: tokenizationEmbeddingsBeginner, panels: [tokenizationEmbeddings.EXPERIMENT, tokenizationEmbeddings.BREAK_IT] },
  { id: 'llm-evaluation', content: llmEvaluationEn, diagram: llmEvaluationDiagram, beginner: llmEvaluationBeginner, panels: [llmEvaluation.EXPERIMENT, llmEvaluation.BREAK_IT] },
  { id: 'model-context-protocol', content: modelContextProtocolEn, diagram: modelContextProtocolDiagram, beginner: modelContextProtocolBeginner, panels: [modelContextProtocol.EXPERIMENT, modelContextProtocol.BREAK_IT] },
  { id: 'terraform-state-locking', content: terraformStateLockingEn, diagram: terraformStateLockingDiagram, beginner: terraformStateLockingBeginner, panels: [terraformStateLocking.EXPERIMENT, terraformStateLocking.BREAK_IT] },
  { id: 'pods-deployments', content: podsDeploymentsEn, diagram: podsDeploymentsDiagram, beginner: podsDeploymentsBeginner, panels: [podsDeployments.EXPERIMENT, podsDeployments.BREAK_IT] },
  { id: 'variables-types-memory', content: variablesTypesMemoryEn, diagram: variablesTypesMemoryDiagram, beginner: variablesTypesMemoryBeginner, panels: [variablesTypesMemory.EXPERIMENT, variablesTypesMemory.BREAK_IT] },
  { id: 'linux-filesystem-paths', content: linuxFilesystemPathsEn, diagram: linuxFilesystemPathsDiagram, beginner: linuxFilesystemPathsBeginner, panels: [linuxFilesystemPaths.EXPERIMENT, linuxFilesystemPaths.BREAK_IT] },
  { id: 'git-commits-history', content: gitCommitsHistoryEn, diagram: gitCommitsHistoryDiagram, beginner: gitCommitsHistoryBeginner, panels: [gitCommitsHistory.EXPERIMENT, gitCommitsHistory.BREAK_IT] },
  { id: 'sql-tables-joins', content: sqlTablesJoinsEn, diagram: sqlTablesJoinsDiagram, beginner: sqlTablesJoinsBeginner, panels: [sqlTablesJoins.EXPERIMENT, sqlTablesJoins.BREAK_IT] },
  { id: 'linux-users-permissions', content: linuxUsersPermissionsEn, diagram: linuxUsersPermissionsDiagram, beginner: linuxUsersPermissionsBeginner, panels: [linuxUsersPermissions.EXPERIMENT, linuxUsersPermissions.BREAK_IT] },
  { id: 'git-branches-merging', content: gitBranchesMergingEn, diagram: gitBranchesMergingDiagram, beginner: gitBranchesMergingBeginner, panels: [gitBranchesMerging.EXPERIMENT, gitBranchesMerging.BREAK_IT] },
  { id: 'sql-indexes-query-plans', content: sqlIndexesQueryPlansEn, diagram: sqlIndexesQueryPlansDiagram, beginner: sqlIndexesQueryPlansBeginner, panels: [sqlIndexesQueryPlans.EXPERIMENT, sqlIndexesQueryPlans.BREAK_IT] },
  { id: 'linux-processes-signals', content: linuxProcessesSignalsEn, diagram: linuxProcessesSignalsDiagram, beginner: linuxProcessesSignalsBeginner, panels: [linuxProcessesSignals.EXPERIMENT, linuxProcessesSignals.BREAK_IT] },
  { id: 'linux-services-logs', content: linuxServicesLogsEn, diagram: linuxServicesLogsDiagram, beginner: linuxServicesLogsBeginner, panels: [linuxServicesLogs.EXPERIMENT, linuxServicesLogs.BREAK_IT] },
  { id: 'linux-resource-troubleshooting', content: linuxResourceTroubleshootingEn, diagram: linuxResourceTroubleshootingDiagram, beginner: linuxResourceTroubleshootingBeginner, panels: [linuxResourceTroubleshooting.EXPERIMENT, linuxResourceTroubleshooting.BREAK_IT] },
  { id: 'git-merge-conflicts', content: gitMergeConflictsEn, diagram: gitMergeConflictsDiagram, beginner: gitMergeConflictsBeginner, panels: [gitMergeConflicts.EXPERIMENT, gitMergeConflicts.BREAK_IT] },
  { id: 'git-rebase-cherry-pick-revert', content: gitRebaseCherryPickRevertEn, diagram: gitRebaseCherryPickRevertDiagram, beginner: gitRebaseCherryPickRevertBeginner, panels: [gitRebaseCherryPickRevert.EXPERIMENT, gitRebaseCherryPickRevert.BREAK_IT] },
  { id: 'git-pull-requests', content: gitPullRequestsEn, diagram: gitPullRequestsDiagram, beginner: gitPullRequestsBeginner, panels: [gitPullRequests.EXPERIMENT, gitPullRequests.BREAK_IT] },
  { id: 'sql-transactions-acid', content: sqlTransactionsAcidEn, diagram: sqlTransactionsAcidDiagram, beginner: sqlTransactionsAcidBeginner, panels: [sqlTransactionsAcid.EXPERIMENT, sqlTransactionsAcid.BREAK_IT] },
  { id: 'sql-locks-deadlocks', content: sqlLocksDeadlocksEn, diagram: sqlLocksDeadlocksDiagram, beginner: sqlLocksDeadlocksBeginner, panels: [sqlLocksDeadlocks.EXPERIMENT, sqlLocksDeadlocks.BREAK_IT] },
  { id: 'sql-replication-sharding', content: sqlReplicationShardingEn, diagram: sqlReplicationShardingDiagram, beginner: sqlReplicationShardingBeginner, panels: [sqlReplicationSharding.EXPERIMENT, sqlReplicationSharding.BREAK_IT] },
  { id: 'control-flow-functions', content: controlFlowFunctionsEn, diagram: controlFlowFunctionsDiagram, beginner: controlFlowFunctionsBeginner, panels: [controlFlowFunctions.EXPERIMENT, controlFlowFunctions.BREAK_IT] },
  { id: 'exceptions-error-handling', content: exceptionsErrorHandlingEn, diagram: exceptionsErrorHandlingDiagram, beginner: exceptionsErrorHandlingBeginner, panels: [exceptionsErrorHandling.EXPERIMENT, exceptionsErrorHandling.BREAK_IT] },
  { id: 'async-programming', content: asyncProgrammingEn, diagram: asyncProgrammingDiagram, beginner: asyncProgrammingBeginner, panels: [asyncProgramming.EXPERIMENT, asyncProgramming.BREAK_IT] },
  { id: 'concurrency-threads', content: concurrencyThreadsEn, diagram: concurrencyThreadsDiagram, beginner: concurrencyThreadsBeginner, panels: [concurrencyThreads.EXPERIMENT, concurrencyThreads.BREAK_IT] },
  { id: 'ip-subnets', content: ipSubnetsEn, diagram: ipSubnetsDiagram, beginner: ipSubnetsBeginner, panels: [ipSubnets.EXPERIMENT, ipSubnets.BREAK_IT] },
  { id: 'tcp-udp', content: tcpUdpEn, diagram: tcpUdpDiagram, beginner: tcpUdpBeginner, panels: [tcpUdp.EXPERIMENT, tcpUdp.BREAK_IT] },
  { id: 'tls-https', content: tlsHttpsEn, diagram: tlsHttpsDiagram, beginner: tlsHttpsBeginner, panels: [tlsHttps.EXPERIMENT, tlsHttps.BREAK_IT] },
  { id: 'reverse-proxy-nat', content: reverseProxyNatEn, diagram: reverseProxyNatDiagram, beginner: reverseProxyNatBeginner, panels: [reverseProxyNat.EXPERIMENT, reverseProxyNat.BREAK_IT] },
  { id: 'network-troubleshooting', content: networkTroubleshootingEn, diagram: networkTroubleshootingDiagram, beginner: networkTroubleshootingBeginner, panels: [networkTroubleshooting.EXPERIMENT, networkTroubleshooting.BREAK_IT] },
  { id: 'defect-lifecycle', content: defectLifecycleEn, diagram: defectLifecycleDiagram, beginner: defectLifecycleBeginner, panels: [defectLifecycle.EXPERIMENT, defectLifecycle.BREAK_IT] },
  { id: 'testing-llm-rag', content: testingLlmRagEn, diagram: testingLlmRagDiagram, beginner: testingLlmRagBeginner, panels: [testingLlmRag.EXPERIMENT, testingLlmRag.BREAK_IT] },
  { id: 'api-auth', content: apiAuthEn, diagram: apiAuthDiagram, beginner: apiAuthBeginner, panels: [apiAuth.EXPERIMENT, apiAuth.BREAK_IT] },
  { id: 'rest-graphql-grpc', content: restGraphqlGrpcEn, diagram: restGraphqlGrpcDiagram, beginner: restGraphqlGrpcBeginner, panels: [restGraphqlGrpc.EXPERIMENT, restGraphqlGrpc.BREAK_IT] },
  { id: 'caching-cdns', content: cachingCdnsEn, diagram: cachingCdnsDiagram, beginner: cachingCdnsBeginner, panels: [cachingCdns.EXPERIMENT, cachingCdns.BREAK_IT] },
  { id: 'replication-consistency', content: replicationConsistencyEn, diagram: replicationConsistencyDiagram, beginner: replicationConsistencyBeginner, panels: [replicationConsistency.EXPERIMENT, replicationConsistency.BREAK_IT] },
  { id: 'rate-limiting', content: rateLimitingEn, diagram: rateLimitingDiagram, beginner: rateLimitingBeginner, panels: [rateLimiting.EXPERIMENT, rateLimiting.BREAK_IT] },
  { id: 'message-queues', content: messageQueuesEn, diagram: messageQueuesDiagram, beginner: messageQueuesBeginner, panels: [messageQueues.EXPERIMENT, messageQueues.BREAK_IT] },
  { id: 'docker-volumes-networking', content: dockerVolumesNetworkingEn, diagram: dockerVolumesNetworkingDiagram, beginner: dockerVolumesNetworkingBeginner, panels: [dockerVolumesNetworking.EXPERIMENT, dockerVolumesNetworking.BREAK_IT] },
  { id: 'multi-stage-builds', content: multiStageBuildsEn, diagram: multiStageBuildsDiagram, beginner: multiStageBuildsBeginner, panels: [multiStageBuilds.EXPERIMENT, multiStageBuilds.BREAK_IT] },
  { id: 'container-security', content: containerSecurityEn, diagram: containerSecurityDiagram, beginner: containerSecurityBeginner, panels: [containerSecurity.EXPERIMENT, containerSecurity.BREAK_IT] },
  { id: 'rbac-network-policies', content: rbacNetworkPoliciesEn, diagram: rbacNetworkPoliciesDiagram, beginner: rbacNetworkPoliciesBeginner, panels: [rbacNetworkPolicies.EXPERIMENT, rbacNetworkPolicies.BREAK_IT] },
  { id: 'vpc-subnets-security-groups', content: vpcSubnetsSecurityGroupsEn, diagram: vpcSubnetsSecurityGroupsDiagram, beginner: vpcSubnetsSecurityGroupsBeginner, panels: [vpcSubnetsSecurityGroups.EXPERIMENT, vpcSubnetsSecurityGroups.BREAK_IT] },
  { id: 'cloud-storage-types', content: cloudStorageTypesEn, diagram: cloudStorageTypesDiagram, beginner: cloudStorageTypesBeginner, panels: [cloudStorageTypes.EXPERIMENT, cloudStorageTypes.BREAK_IT] },
  { id: 'ha-disaster-recovery', content: haDisasterRecoveryEn, diagram: haDisasterRecoveryDiagram, beginner: haDisasterRecoveryBeginner, panels: [haDisasterRecovery.EXPERIMENT, haDisasterRecovery.BREAK_IT] },
  { id: 'cloud-cost-optimisation', content: cloudCostOptimisationEn, diagram: cloudCostOptimisationDiagram, beginner: cloudCostOptimisationBeginner, panels: [cloudCostOptimisation.EXPERIMENT, cloudCostOptimisation.BREAK_IT] },
  { id: 'terraform-modules-variables', content: terraformModulesVariablesEn, diagram: terraformModulesVariablesDiagram, beginner: terraformModulesVariablesBeginner, panels: [terraformModulesVariables.EXPERIMENT, terraformModulesVariables.BREAK_IT] },
  { id: 'infrastructure-drift', content: infrastructureDriftEn, diagram: infrastructureDriftDiagram, beginner: infrastructureDriftBeginner, panels: [infrastructureDrift.EXPERIMENT, infrastructureDrift.BREAK_IT] },
  { id: 'ansible-config-management', content: ansibleConfigManagementEn, diagram: ansibleConfigManagementDiagram, beginner: ansibleConfigManagementBeginner, panels: [ansibleConfigManagement.EXPERIMENT, ansibleConfigManagement.BREAK_IT] },
  { id: 'artifacts-registries', content: artifactsRegistriesEn, diagram: artifactsRegistriesDiagram, beginner: artifactsRegistriesBeginner, panels: [artifactsRegistries.EXPERIMENT, artifactsRegistries.BREAK_IT] },
  { id: 'gitops-argocd', content: gitopsArgocdEn, diagram: gitopsArgocdDiagram, beginner: gitopsArgocdBeginner, panels: [gitopsArgocd.EXPERIMENT, gitopsArgocd.BREAK_IT] },
  { id: 'pipeline-security', content: pipelineSecurityEn, diagram: pipelineSecurityDiagram, beginner: pipelineSecurityBeginner, panels: [pipelineSecurity.EXPERIMENT, pipelineSecurity.BREAK_IT] },
  { id: 'kafka-topics-partitions', content: kafkaTopicsPartitionsEn, diagram: kafkaTopicsPartitionsDiagram, beginner: kafkaTopicsPartitionsBeginner, panels: [kafkaTopicsPartitions.EXPERIMENT, kafkaTopicsPartitions.BREAK_IT] },
  { id: 'kafka-consumer-groups', content: kafkaConsumerGroupsEn, diagram: kafkaConsumerGroupsDiagram, beginner: kafkaConsumerGroupsBeginner, panels: [kafkaConsumerGroups.EXPERIMENT, kafkaConsumerGroups.BREAK_IT] },
  { id: 'kafka-consumer-lag', content: kafkaConsumerLagEn, diagram: kafkaConsumerLagDiagram, beginner: kafkaConsumerLagBeginner, panels: [kafkaConsumerLag.EXPERIMENT, kafkaConsumerLag.BREAK_IT] },
  { id: 'kafka-delivery-guarantees', content: kafkaDeliveryGuaranteesEn, diagram: kafkaDeliveryGuaranteesDiagram, beginner: kafkaDeliveryGuaranteesBeginner, panels: [kafkaDeliveryGuarantees.EXPERIMENT, kafkaDeliveryGuarantees.BREAK_IT] },
  { id: 'etl-vs-elt', content: etlVsEltEn, diagram: etlVsEltDiagram, beginner: etlVsEltBeginner, panels: [etlVsElt.EXPERIMENT, etlVsElt.BREAK_IT] },
  { id: 'batch-vs-stream', content: batchVsStreamEn, diagram: batchVsStreamDiagram, beginner: batchVsStreamBeginner, panels: [batchVsStream.EXPERIMENT, batchVsStream.BREAK_IT] },
  { id: 'data-lakes-warehouses', content: dataLakesWarehousesEn, diagram: dataLakesWarehousesDiagram, beginner: dataLakesWarehousesBeginner, panels: [dataLakesWarehouses.EXPERIMENT, dataLakesWarehouses.BREAK_IT] },
  { id: 'data-quality-lineage', content: dataQualityLineageEn, diagram: dataQualityLineageDiagram, beginner: dataQualityLineageBeginner, panels: [dataQualityLineage.EXPERIMENT, dataQualityLineage.BREAK_IT] },
  { id: 'attention-transformers', content: attentionTransformersEn, diagram: attentionTransformersDiagram, beginner: attentionTransformersBeginner, panels: [attentionTransformers.EXPERIMENT, attentionTransformers.BREAK_IT] },
  { id: 'hashing-vs-encryption', content: hashingVsEncryptionEn, diagram: hashingVsEncryptionDiagram, beginner: hashingVsEncryptionBeginner, panels: [hashingVsEncryption.EXPERIMENT, hashingVsEncryption.BREAK_IT] },
  { id: 'authn-vs-authz', content: authnVsAuthzEn, diagram: authnVsAuthzDiagram, beginner: authnVsAuthzBeginner, panels: [authnVsAuthz.EXPERIMENT, authnVsAuthz.BREAK_IT] },
  { id: 'web-vulnerabilities', content: webVulnerabilitiesEn, diagram: webVulnerabilitiesDiagram, beginner: webVulnerabilitiesBeginner, panels: [webVulnerabilities.EXPERIMENT, webVulnerabilities.BREAK_IT] },
  { id: 'certificates-tls', content: certificatesTlsEn, diagram: certificatesTlsDiagram, beginner: certificatesTlsBeginner, panels: [certificatesTls.EXPERIMENT, certificatesTls.BREAK_IT] },
  { id: 'secrets-management', content: secretsManagementEn, diagram: secretsManagementDiagram, beginner: secretsManagementBeginner, panels: [secretsManagement.EXPERIMENT, secretsManagement.BREAK_IT] },
  { id: 'supply-chain-security', content: supplyChainSecurityEn, diagram: supplyChainSecurityDiagram, beginner: supplyChainSecurityBeginner, panels: [supplyChainSecurity.EXPERIMENT, supplyChainSecurity.BREAK_IT] },
  { id: 'requirements-acceptance-criteria', content: requirementsAcceptanceCriteriaEn, diagram: requirementsAcceptanceCriteriaDiagram, beginner: requirementsAcceptanceCriteriaBeginner, panels: [requirementsAcceptanceCriteria.EXPERIMENT, requirementsAcceptanceCriteria.BREAK_IT] },
  { id: 'how-browsers-render', content: howBrowsersRenderEn, diagram: howBrowsersRenderDiagram, beginner: howBrowsersRenderBeginner, panels: [howBrowsersRender.EXPERIMENT, howBrowsersRender.BREAK_IT] },
  { id: 'web-accessibility-testing', content: webAccessibilityTestingEn, diagram: webAccessibilityTestingDiagram, beginner: webAccessibilityTestingBeginner, panels: [webAccessibilityTesting.EXPERIMENT, webAccessibilityTesting.BREAK_IT] },
  { id: 'performance-load-testing', content: performanceLoadTestingEn, diagram: performanceLoadTestingDiagram, beginner: performanceLoadTestingBeginner, panels: [performanceLoadTesting.EXPERIMENT, performanceLoadTesting.BREAK_IT] },
  { id: 'components-and-state', content: componentsAndStateEn, diagram: componentsAndStateDiagram, beginner: componentsAndStateBeginner, panels: [componentsAndState.EXPERIMENT, componentsAndState.BREAK_IT] },
  { id: 'mobile-app-lifecycle', content: mobileAppLifecycleEn, diagram: mobileAppLifecycleDiagram, beginner: mobileAppLifecycleBeginner, panels: [mobileAppLifecycle.EXPERIMENT, mobileAppLifecycle.BREAK_IT] },
  { id: 'data-modelling-normalisation', content: dataModellingNormalisationEn, diagram: dataModellingNormalisationDiagram, beginner: dataModellingNormalisationBeginner, panels: [dataModellingNormalisation.EXPERIMENT, dataModellingNormalisation.BREAK_IT] },
  { id: 'routing-vlans', content: routingVlansEn, diagram: routingVlansDiagram, beginner: routingVlansBeginner, panels: [routingVlans.EXPERIMENT, routingVlans.BREAK_IT] },
  { id: 'threat-detection-siem', content: threatDetectionSiemEn, diagram: threatDetectionSiemDiagram, beginner: threatDetectionSiemBeginner, panels: [threatDetectionSiem.EXPERIMENT, threatDetectionSiem.BREAK_IT] },
  { id: 'webhooks-integrations', content: webhooksIntegrationsEn, diagram: webhooksIntegrationsDiagram, beginner: webhooksIntegrationsBeginner, panels: [webhooksIntegrations.EXPERIMENT, webhooksIntegrations.BREAK_IT] },
  { id: 'architecture-decisions', content: architectureDecisionsEn, diagram: architectureDecisionsDiagram, beginner: architectureDecisionsBeginner, panels: [architectureDecisions.EXPERIMENT, architectureDecisions.BREAK_IT] },
  { id: 'ml-training-overfitting', content: mlTrainingOverfittingEn, diagram: mlTrainingOverfittingDiagram, beginner: mlTrainingOverfittingBeginner, panels: [mlTrainingOverfitting.EXPERIMENT, mlTrainingOverfitting.BREAK_IT] },
  { id: 'neural-networks-gradient-descent', content: neuralNetworksGradientDescentEn, diagram: neuralNetworksGradientDescentDiagram, beginner: neuralNetworksGradientDescentBeginner, panels: [neuralNetworksGradientDescent.EXPERIMENT, neuralNetworksGradientDescent.BREAK_IT] },
  { id: 'mlops-model-drift', content: mlopsModelDriftEn, diagram: mlopsModelDriftDiagram, beginner: mlopsModelDriftBeginner, panels: [mlopsModelDrift.EXPERIMENT, mlopsModelDrift.BREAK_IT] },
  { id: 'llm-inference-serving', content: inferenceEn, diagram: inferenceDiagram, beginner: inferenceBeginner, panels: [inference.EXPERIMENT, inference.BREAK_IT] },
  { id: 'power-bi', content: powerbiEn, diagram: powerbiDiagram, beginner: powerbiBeginner, panels: [powerbi.EXPERIMENT, powerbi.BREAK_IT] },
  { id: 'spark', content: sparkEn, diagram: sparkDiagram, beginner: sparkBeginner, panels: [spark.EXPERIMENT, spark.BREAK_IT] },
  { id: 'jenkins', content: jenkinsEn, diagram: jenkinsDiagram, beginner: jenkinsBeginner, panels: [jenkins.EXPERIMENT, jenkins.BREAK_IT] },
  { id: 'cypress', content: cypressEn, diagram: cypressDiagram, beginner: cypressBeginner, panels: [cypress.EXPERIMENT, cypress.BREAK_IT] },
  { id: 'selenium', content: seleniumEn, diagram: seleniumDiagram, beginner: seleniumBeginner, panels: [selenium.EXPERIMENT, selenium.BREAK_IT] },
  { id: 'llm-production-cost-latency', content: llmProductionCostLatencyEn, diagram: llmProductionCostLatencyDiagram, beginner: llmProductionCostLatencyBeginner, panels: [llmProductionCostLatency.EXPERIMENT, llmProductionCostLatency.BREAK_IT] },
];
