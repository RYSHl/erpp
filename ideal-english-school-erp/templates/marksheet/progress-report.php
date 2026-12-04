<?php
/**
 * Printable Template: Student Progress Report Card (4-Evaluation)
 * Mirrors client builder: buildProgressReportHtml()
 */

require_once dirname(__DIR__, 2) . "/config/config.php";
require_once dirname(__DIR__, 2) . "/includes/helpers.php";

$schoolName     = iesEscape(IES_SCHOOL_NAME);
$schoolLocation = iesEscape(IES_SCHOOL_LOCATION);
$sessionYear    = iesEscape(IES_ACADEMIC_SESSION);
?>
<div class="ies-print-template" data-template="progress-report">
  <div class="print-inst-header" style="text-align:center; border-bottom:2px solid #14284b; padding-bottom:10px; margin-bottom:14px;">
    <img src="assets/images/logo/ies-logo.jpg" alt="IES Emblem" style="height:56px; width:auto; margin-bottom:6px;">
    <h2 style="margin:0; color:#14284b;"><?= $schoolName ?></h2>
    <p style="margin:2px 0; font-size:12px;">Affiliated with Assam State School Education Board, Div-I &middot; <?= $schoolLocation ?> &middot; Academic Session <?= $sessionYear ?></p>
    <p style="margin:2px 0; font-size:11px; color:#566175;">UDISE Code: 18210306507 | School Code: 05H0972 | Verification: ies.dholai@zohomail.in</p>
    <h4 style="margin:6px 0 0; text-transform:uppercase; letter-spacing:0.6px; color:#14284b;">Annual Progress Report</h4>
  </div>
  <div class="print-template-body">
    <?= $templateBodyHtml ?? "" ?>
  </div>
</div>
