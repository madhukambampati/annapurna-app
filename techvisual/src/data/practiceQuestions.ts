import { findLesson, lessonPath } from '../lessons/registry';
import { findLab, labPath } from './labs';
import type { BankQuestion } from './assessmentBank';

type Case = [prompt: string, answer: string, distractor: string, alternative: string, explanation: string];

// Further cases for the five lesson quizzes and three specialist lab assessments.
// The bank is imported only by the assessment route. Options shuffle on each attempt.
const cases: Record<string, Case[]> = {
  'aws-s3-access': [
    ["Which service holds the bytes of today.csv?", "Amazon S3", "EC2", "IAM", "The report is an S3 object. EC2 runs the application and IAM defines permissions."],
    ["The role exists but EC2 cannot use it. Where should you look first?", "Instance profile", "Object metadata", "Bucket filename", "An EC2 instance profile connects the running instance with its role."],
    ["Which part of an IAM statement identifies the operation?", "Action", "Resource", "Effect", "Action says what the caller can do. Resource says where and Effect allows or denies it."],
    ["Which ARN selects objects below the reports prefix in bucket acme?", "arn:aws:s3:::acme/reports/*", "arn:aws:s3:::acme", "arn:aws:s3:::acme/*", "Object ARNs include the key. The wider wildcard also covers unrelated objects."],
    ["An applicable explicit Deny conflicts with an Allow. Which wins?", "The explicit Deny", "The newer rule", "The role grant", "An applicable explicit deny overrides an allow. Adding another allow cannot resolve this conflict."],
    ["Which operation is unnecessary to fetch a known object key?", "s3:ListBucket", "s3:GetObject", "Reading the object", "Listing discovers keys. A direct read supplies the key already."],
    ["What is the resource for ListBucket on acme?", "arn:aws:s3:::acme", "arn:aws:s3:::acme/*", "arn:aws:s3:::acme/reports/*", "Listing operates on a bucket. A prefix condition can narrow the returned keys."],
    ["Which test reveals excessive write access?", "Try a simulated upload", "Read a second permitted file", "Repeat the first successful read", "A positive read demonstrates functionality. A denied write checks the intended boundary."],
    ["What is reports/today.csv inside a bucket?", "An object key", "An IAM role", "A bucket policy", "S3 keys identify objects. The slash helps group names by prefix."],
    ["Which evidence fits the smallest required access?", "Read the report only", "Read any object in the bucket", "Read and overwrite reports", "Check both the successful report read and refusals for unrelated reads or writes."],
  ],
  'azure-blob-access': [
    ["What is the app’s principal in this example?", "Its managed identity", "The reports container", "The storage account", "A principal is the identity receiving a role assignment."],
    ["Which service issues the identity an access token?", "Microsoft Entra ID", "The reports container", "The app itself", "The identity obtains an Entra token for the target service. Access checks still apply."],
    ["Which resource contains a blob?", "A container", "A VM", "A role definition", "A storage account contains containers and each container holds blobs."],
    ["The correct role is assigned to a developer. Why does the app still fail?", "Wrong principal for the grant", "Missing file extension", "Insufficient compute", "The app makes requests with its own identity. The developer’s rights are separate."],
    ["What combines principal, role and scope?", "Role assignment", "Storage access tier", "Blob metadata", "The assignment ties who to which permissions and where they apply."],
    ["What happens if an account-wide data reader also gets reports-only reader access?", "Wider access remains", "Payroll reads stop", "All reads are blocked", "A narrower additional grant does not cancel inherited permissions."],
    ["What distinguishes a data action from reading resource settings?", "It covers blob contents", "It increases account capacity", "It changes the app hostname", "Reading blob contents requires the corresponding data permission when using Entra authorisation."],
    ["Which request tests whether the container scope is too broad?", "Read a payroll blob", "Read a reports blob", "List report filenames", "Use a known object outside reports to check the boundary in the simulation."],
    ["What should happen to an upload with only Storage Blob Data Reader?", "The upload is denied", "It replaces an existing file", "It saves a copy", "The reader role grants read access. A write requires an additional permission."],
    ["Why retest after a role change has propagated?", "Assignments take time", "Blob names are regenerated", "The file changes region", "Role changes can take time to take effect. Confirm the assignment and retry before expanding permissions."],
  ],
  'etl-reconciliation': [
    ["What is the grain of the target table?", "One row per receipt", "One row per dollar amount", "One row per retry", "Grain describes what a single row represents. A stable receipt ID identifies it."],
    ["Three receipts have equal totals and distinct IDs. How many should survive?", "Three", "One", "None", "Deduplicate on identity. Matching amounts alone do not imply duplicate sales."],
    ["Which transformation maps 5 cents to dollars?", "0.05", "0.50", "5.00", "One dollar has a hundred cents. Preserve two decimal places."],
    ["How can a check reveal extra target keys?", "Target minus source", "Source minus target", "Sum both amount columns", "The set difference in this direction finds unexpected target IDs. Reverse it for missing keys."],
    ["A join returns three rows for two unique source IDs. What should you inspect?", "Duplicate target keys", "Currency display precision", "The column sort order", "Multiple matches for the same key multiply joined rows."],
    ["Which type preserves exact dollar amounts in this exercise?", "Fixed decimal", "Approximate float", "Boolean flag", "Use integer cents or an appropriate decimal type to avoid binary floating point rounding."],
    ["Which replay result shows idempotence for an unchanged input?", "Same keys and amounts", "Same keys with double amounts", "Double the number of rows", "A repeat should preserve the resulting business data."],
    ["Which check catches a total that is 100 times too high?", "Verify unit conversion", "Verify the number of columns", "Verify distinct IDs", "A cents value copied into dollars can preserve all keys while multiplying the value by 100."],
    ["The batch contains A=250 and B=400 cents. What should the total be after two safe runs?", "$6.50", "$13.00", "$650.00", "Each order appears once. Convert 650 cents once even after a retry."],
    ["Which evidence should accompany a failed row check?", "ID, expected and actual", "Only the final report total", "The number of target columns", "A per-key comparison identifies the incorrect mapping without exposing unrelated data."],
  ],
  'selenium': [
    ["A receipt appears at 800 ms with a 500 ms limit. What is the expected result?", "Timeout", "Success at 500 ms", "Two purchases", "The condition cannot be observed before the deadline."],
    ["Why avoid a fixed sleep on a fast page?", "It always waits in full", "It retries the wrong element", "It changes the selector", "A conditional wait may return as soon as the condition is observed."],
    ["The locator matches Cancel and Pay. How should you improve it?", "Target Pay uniquely", "Click either one", "Increase the timeout", "Waiting cannot fix an ambiguous locator. Scope it to the intended control."],
    ["What does a WebDriverWait timeout describe?", "The condition was unmet", "The application is unavailable", "The locator was definitely wrong", "A timeout alone cannot distinguish a wrong locator from slow rendering or a changed state."],
    ["Which method ends the whole WebDriver session?", "quit()", "close()", "refresh()", "Closing one window may leave others open. Quit ends the session."],
    ["The receipt is present but hidden. Which check fails?", "Visibility", "Presence", "Locator syntax", "An element can belong to the document while hidden from the user."],
    ["Why avoid mixing long implicit and explicit waits?", "Unpredictable delays", "Assertions become optional", "Selectors become unstable", "Each element lookup can wait inside the polling loop and extend the effective wait."],
    ["Which evidence helps diagnose an intercepted click?", "Screenshot of an overlay", "Test execution order alone", "The browser window title", "Another element may receive the click even when the target is enabled."],
    ["Which step risks a duplicate purchase after a slow receipt?", "Retrying the payment click", "Polling for a visible receipt", "Reading the order reference", "An action can have a side effect even when the confirmation has not rendered."],
    ["The button becomes ready at 300 ms. Checks run at 0, 200 and 400 ms. When is it first observed?", "400 ms", "300 ms", "200 ms", "The first poll after readiness occurs at 400 ms."],
  ],
  'cypress': [
    ["A button is covered by a dialog. What should a test do?", "Resolve the dialog first", "Repeat the purchase command", "Force every interaction", "Cypress checks actionability. A real customer would also need to handle the dialog."],
    ["Which chain checks text until it matches?", "get then should", "wait then log", "visit then screenshot", "A linked should assertion retries the query. Logging a result does not check it."],
    ["What does a response alias help a test observe?", "A matching network request", "The physical monitor refresh", "The browser process count", "An intercept alias can identify a request and response without proving that the UI updated."],
    ["A receipt appears at 1.2 s with a 1 s query timeout. What happens?", "The assertion fails", "The payment clicks again", "The result always passes", "The assertion reaches the configured deadline before the receipt appears."],
    ["Why query again after a page redraw?", "The original node may detach", "The page must be reinstalled", "The timeout must be unlimited", "A new query can find the current element after rendering replaces the old one."],
    ["Which attribute is least tied to layout in this fixture?", "data-cy", "A row position", "A CSS colour class", "An agreed test attribute can remain stable while style and layout change."],
    ["Where does cy.intercept belong to observe an immediate payment request?", "Before the click", "After the response arrives", "Inside the final assertion", "Register the observer before the action triggers the request."],
    ["What does a successful stubbed response demonstrate?", "UI handling of the fixture", "Availability of the live service", "Real payment settlement", "A stub supplies controlled data. It leaves the real backend untested."],
    ["Which callback runs once per command instead of retrying its assertion?", "then", "should", "A linked query", "A then callback consumes a yielded value once. Use should for retryable checks."],
    ["Why check receipt content as well as visibility?", "An old receipt may be visible", "The query always clicks again", "Visible text cancels retries", "Checking an expected order identifier can distinguish this receipt from an earlier one."],
  ],
  'jenkins': [
    ["A job is queued with no matching agent. What should you inspect?", "Agent labels and capacity", "The report file extension", "The application colour theme", "A matching online executor must be available for the requested work."],
    ["Where does a Declarative Pipeline group named phases?", "stages", "credentials", "environment", "The stages block groups stages such as Build and Test."],
    ["What belongs inside steps in a stage?", "A shell command", "A second pipeline", "A node assignment", "Steps contain the operations that execute within a stage."],
    ["What is the safest source for a deployment credential?", "A scoped credential binding", "A literal token in the Jenkinsfile", "A password in a public artifact", "Use a scoped credential on trusted work only. Avoid exposing it in logs."],
    ["What does a green build tell you?", "The configured build checks passed", "Every production risk is gone", "All customer journeys were tried", "The build result describes only checks and policies actually configured."],
    ["Which version should a later job promote?", "The tested package", "A fresh build of latest main", "Any matching filename", "Use an immutable build identity or digest to avoid promoting different bytes."],
    ["A test script logs failures but exits zero. What can happen?", "The stage can appear green", "All steps run again", "The workspace is always deleted", "Without an additional result check, sh sees a successful exit code."],
    ["Which record is useful when reproducing a failure?", "Revision and failing step", "Dashboard colour and theme", "Agent display name alone", "Tie the console evidence to the exact source revision and environment."],
    ["Which check catches a missing package in a successful build?", "Require a matching archive", "Allow an empty artifact list", "Skip publishing entirely", "archiveArtifacts fails by default if the pattern matches no files."],
    ["How should two independent long checks use spare executors?", "Run parallel branches", "Repeat a stage", "Disable all test reporting", "Parallel independent work can shorten elapsed time when resources permit."],
  ],
  'spark': [
    ["What runs tasks on behalf of the application?", "Executors", "Schemas", "Source file headers", "Executor processes run assigned tasks and may keep cached data."],
    ["Four equal partitions each need one second. Two slots are free. What is ideal elapsed time?", "2 seconds", "1 second", "4 seconds", "Two simultaneous tasks require two waves, ignoring overhead."],
    ["Only one task runs far longer than its peers. What should you investigate?", "Skew in partition sizes", "Column labels", "The chart display order", "A hot key can place much more work in one partition than the others."],
    ["What is the risk of collect on a very large result?", "Running the driver out of memory", "Deleting the input partitions", "Skipping every transformation", "Collect returns all result rows to the driver. Limit the result before collecting a sample."],
    ["Which change can reduce shuffled data without changing the metric?", "Filter irrelevant rows early", "Drop the most common group", "Discard every second input row", "Exclude records outside the requested scope before the expensive exchange."],
    ["Which tool helps compare task durations in a stage?", "Spark web UI", "The schema", "A text editor", "The stage view shows task timing and shuffle metrics."],
    ["Why can too many tiny partitions be costly?", "Task setup overhead", "Each row becomes a new driver", "Grouping stops being possible", "Each task carries scheduling and setup costs even with little data."],
    ["Why may adding executors fail to speed up one hot partition?", "One task owns that partition", "Each task uses all slots", "Every task requires a new cluster", "One long task can determine the completion time even when other slots are idle."],
    ["Which method helps inspect a DataFrame execution plan?", "explain()", "show()", "printSchema()", "Explain displays the plan. Look for exchanges and operators along the way."],
    ["A and B each have two rows of 5. What should groupBy key and sum produce?", "A 10 and B 10", "One total of 20", "A 5 and B 5", "Group boundaries determine which amounts are added together."],
  ],
  'power-bi': [
    ["Which table holds individual purchase amounts in this model?", "Sales fact table", "Region table", "The slicer settings", "The fact table stores business events at a declared grain."],
    ["A disconnected region slicer leaves revenue unchanged. What should you inspect?", "The filter path", "The bar chart colours", "Report page dimensions", "Check the relationship, its direction and visual interactions before changing the formula."],
    ["What is the grain of a table with one row per order line?", "An order line", "A customer", "A distinct region", "An order can have several lines. Count distinct order IDs to count orders."],
    ["How does COUNTROWS differ from SUM in this model?", "It counts visible sales rows", "It totals the amount", "It changes the currency conversion", "Row counts and amounts answer different business questions."],
    ["What happens when a region key is duplicated on the intended one side?", "The uniqueness rule fails", "Revenue automatically doubles", "The slicer always becomes blank", "A one-to-many relationship needs unique keys on its one side. Repair the lookup first."],
    ["Which language defines measures in Power BI?", "DAX", "Power Query M", "CSS", "DAX defines calculations evaluated by the semantic model. M is often used for data preparation."],
    ["What can bring newly added source rows into an imported model?", "A successful data refresh", "Changing the visual title", "Clearing a slicer selection", "Import mode stores a copy. Refiltering the current copy does not fetch a newer one."],
    ["Why can a total percentage differ from the sum of row percentages?", "The total has its own context", "The report always rounds down", "The slicer changes the source data", "A measure can recalculate a ratio across all visible rows instead of adding ratios."],
    ["Which option enforces access restrictions beyond a visual filter?", "Configured row-level security", "A hidden slicer on a report page", "A single bar chart", "A slicer is an exploration tool. Security must be enforced for the intended viewers and tested separately."],
    ["Which check best verifies a regional report?", "Compare each region to source rows", "Read the grand total alone", "Make all bars the same colour", "The all-region total can be correct even if a filter fails to reach sales."],
  ],
};

export const practiceQuestions: BankQuestion[] = Object.entries(cases).flatMap(([id, rows]) => {
  const lesson = findLesson(id);
  const lab = findLab(id)!;
  const source = lesson
    ? { title: lesson.title, url: lessonPath(lesson), lessonId: id }
    : { title: lab.title, url: labPath(id), labId: id };
  return rows.map(([prompt, answer, b, c, explanation], i) => ({
    id: 'practice-' + id + '-' + i, prompt, options: [answer, b, c], correct: [0], explanation,
    topic: (lesson ?? lab).topic, source,
  }));
});
