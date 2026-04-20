<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;use Illuminate\Http\Request;use Illuminate\Support\Facades\DB;
class AuditLogController extends Controller { public function index(Request $r){$q=DB::table('AuditLog');if($r->query('action')){$q->where('action',$r->query('action'));}return response()->json($q->orderByDesc('accessTime')->paginate(25));}}
