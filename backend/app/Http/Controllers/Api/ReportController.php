<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
class ReportController extends Controller { public function show(string $type){ return response()->json(['type'=>$type,'generatedAt'=>now(),'data'=>[]]); }}
