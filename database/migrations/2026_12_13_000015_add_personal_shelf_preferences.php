<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::getDriverName() === 'sqlite') {
            // ADD COLUMN nullable con FK inline evita reconstruir users y sus referencias.
            DB::statement('ALTER TABLE users ADD COLUMN last_space_id INTEGER REFERENCES spaces(id) ON DELETE SET NULL');
        } else {
            Schema::table('users', function (Blueprint $table) {
                $table->foreignId('last_space_id')->nullable()->constrained('spaces')->nullOnDelete();
            });
        }
        Schema::table('space_user', function (Blueprint $table) {
            $table->unsignedInteger('position')->nullable();
        });
        DB::table('users')->orderBy('id')->chunkById(100, function ($users) {
            foreach ($users as $user) {
                $ids = DB::table('space_user')->where('user_id', $user->id)->orderBy('space_id')->pluck('space_id');
                foreach ($ids as $position => $id) {
                    DB::table('space_user')->where('user_id', $user->id)->where('space_id', $id)->update(['position' => $position]);
                }
            }
        });
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'sqlite') {
            DB::statement('ALTER TABLE users DROP COLUMN last_space_id');
        } else {
            Schema::table('users', fn (Blueprint $table) => $table->dropConstrainedForeignId('last_space_id'));
        }
        Schema::table('space_user', fn (Blueprint $table) => $table->dropColumn('position'));
    }
};
