using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace api.Migrations
{
    /// <inheritdoc />
    public partial class AddTaskPriority : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ClientToMatter_Matter_FirmId_MatterId",
                table: "ClientToMatter");

            migrationBuilder.DropForeignKey(
                name: "FK_Matter_Firms_FirmId",
                table: "Matter");

            migrationBuilder.DropForeignKey(
                name: "FK_UserToMatter_Matter_FirmId_MatterId",
                table: "UserToMatter");

            migrationBuilder.DropUniqueConstraint(
                name: "AK_Matter_FirmId_Id",
                table: "Matter");

            migrationBuilder.DropPrimaryKey(
                name: "PK_Matter",
                table: "Matter");

            migrationBuilder.RenameTable(
                name: "Matter",
                newName: "Matters");

            migrationBuilder.RenameIndex(
                name: "IX_Matter_FirmId_MatterReference",
                table: "Matters",
                newName: "IX_Matters_FirmId_MatterReference");

            migrationBuilder.AlterColumn<string>(
                name: "Title",
                table: "Tasks",
                type: "character varying(200)",
                maxLength: 200,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "text");

            migrationBuilder.AlterColumn<string>(
                name: "Status",
                table: "Tasks",
                type: "character varying(20)",
                maxLength: 20,
                nullable: false,
                oldClrType: typeof(int),
                oldType: "integer");

            migrationBuilder.AlterColumn<bool>(
                name: "IsArchived",
                table: "Tasks",
                type: "boolean",
                nullable: false,
                defaultValue: false,
                oldClrType: typeof(bool),
                oldType: "boolean");

            migrationBuilder.AddColumn<int>(
                name: "Priority",
                table: "Tasks",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddUniqueConstraint(
                name: "AK_Matters_FirmId_Id",
                table: "Matters",
                columns: new[] { "FirmId", "Id" });

            migrationBuilder.AddPrimaryKey(
                name: "PK_Matters",
                table: "Matters",
                column: "Id");

            migrationBuilder.CreateIndex(
                name: "IX_Tasks_FirmId_AssignedUserId_Status",
                table: "Tasks",
                columns: new[] { "FirmId", "AssignedUserId", "Status" });

            migrationBuilder.CreateIndex(
                name: "IX_Tasks_FirmId_CreatedByUserId",
                table: "Tasks",
                columns: new[] { "FirmId", "CreatedByUserId" });

            migrationBuilder.CreateIndex(
                name: "IX_Tasks_FirmId_MatterId",
                table: "Tasks",
                columns: new[] { "FirmId", "MatterId" });

            migrationBuilder.AddForeignKey(
                name: "FK_ClientToMatter_Matters_FirmId_MatterId",
                table: "ClientToMatter",
                columns: new[] { "FirmId", "MatterId" },
                principalTable: "Matters",
                principalColumns: new[] { "FirmId", "Id" },
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Matters_Firms_FirmId",
                table: "Matters",
                column: "FirmId",
                principalTable: "Firms",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Tasks_Firms_FirmId",
                table: "Tasks",
                column: "FirmId",
                principalTable: "Firms",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Tasks_Matters_FirmId_MatterId",
                table: "Tasks",
                columns: new[] { "FirmId", "MatterId" },
                principalTable: "Matters",
                principalColumns: new[] { "FirmId", "Id" },
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Tasks_Users_FirmId_AssignedUserId",
                table: "Tasks",
                columns: new[] { "FirmId", "AssignedUserId" },
                principalTable: "Users",
                principalColumns: new[] { "FirmId", "Id" },
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Tasks_Users_FirmId_CreatedByUserId",
                table: "Tasks",
                columns: new[] { "FirmId", "CreatedByUserId" },
                principalTable: "Users",
                principalColumns: new[] { "FirmId", "Id" },
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_UserToMatter_Matters_FirmId_MatterId",
                table: "UserToMatter",
                columns: new[] { "FirmId", "MatterId" },
                principalTable: "Matters",
                principalColumns: new[] { "FirmId", "Id" },
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ClientToMatter_Matters_FirmId_MatterId",
                table: "ClientToMatter");

            migrationBuilder.DropForeignKey(
                name: "FK_Matters_Firms_FirmId",
                table: "Matters");

            migrationBuilder.DropForeignKey(
                name: "FK_Tasks_Firms_FirmId",
                table: "Tasks");

            migrationBuilder.DropForeignKey(
                name: "FK_Tasks_Matters_FirmId_MatterId",
                table: "Tasks");

            migrationBuilder.DropForeignKey(
                name: "FK_Tasks_Users_FirmId_AssignedUserId",
                table: "Tasks");

            migrationBuilder.DropForeignKey(
                name: "FK_Tasks_Users_FirmId_CreatedByUserId",
                table: "Tasks");

            migrationBuilder.DropForeignKey(
                name: "FK_UserToMatter_Matters_FirmId_MatterId",
                table: "UserToMatter");

            migrationBuilder.DropIndex(
                name: "IX_Tasks_FirmId_AssignedUserId_Status",
                table: "Tasks");

            migrationBuilder.DropIndex(
                name: "IX_Tasks_FirmId_CreatedByUserId",
                table: "Tasks");

            migrationBuilder.DropIndex(
                name: "IX_Tasks_FirmId_MatterId",
                table: "Tasks");

            migrationBuilder.DropUniqueConstraint(
                name: "AK_Matters_FirmId_Id",
                table: "Matters");

            migrationBuilder.DropPrimaryKey(
                name: "PK_Matters",
                table: "Matters");

            migrationBuilder.DropColumn(
                name: "Priority",
                table: "Tasks");

            migrationBuilder.RenameTable(
                name: "Matters",
                newName: "Matter");

            migrationBuilder.RenameIndex(
                name: "IX_Matters_FirmId_MatterReference",
                table: "Matter",
                newName: "IX_Matter_FirmId_MatterReference");

            migrationBuilder.AlterColumn<string>(
                name: "Title",
                table: "Tasks",
                type: "text",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "character varying(200)",
                oldMaxLength: 200);

            migrationBuilder.AlterColumn<int>(
                name: "Status",
                table: "Tasks",
                type: "integer",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "character varying(20)",
                oldMaxLength: 20);

            migrationBuilder.AlterColumn<bool>(
                name: "IsArchived",
                table: "Tasks",
                type: "boolean",
                nullable: false,
                oldClrType: typeof(bool),
                oldType: "boolean",
                oldDefaultValue: false);

            migrationBuilder.AddUniqueConstraint(
                name: "AK_Matter_FirmId_Id",
                table: "Matter",
                columns: new[] { "FirmId", "Id" });

            migrationBuilder.AddPrimaryKey(
                name: "PK_Matter",
                table: "Matter",
                column: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_ClientToMatter_Matter_FirmId_MatterId",
                table: "ClientToMatter",
                columns: new[] { "FirmId", "MatterId" },
                principalTable: "Matter",
                principalColumns: new[] { "FirmId", "Id" },
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Matter_Firms_FirmId",
                table: "Matter",
                column: "FirmId",
                principalTable: "Firms",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_UserToMatter_Matter_FirmId_MatterId",
                table: "UserToMatter",
                columns: new[] { "FirmId", "MatterId" },
                principalTable: "Matter",
                principalColumns: new[] { "FirmId", "Id" },
                onDelete: ReferentialAction.Restrict);
        }
    }
}
