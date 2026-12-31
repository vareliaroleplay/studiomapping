#define FILTERSCRIPT
#include <a_samp>

stock Catat(const baris[])
{
    new File:f = fopen("xstudgt_titik.txt", io_append);
    if (!f) return 0;
    fwrite(f, baris);
    fclose(f);
    return 1;
}

public OnPlayerCommandText(playerid, cmdtext[])
{
    new Float:x, Float:y, Float:z, out[180];
    GetPlayerPos(playerid, x, y, z);
    if (!strcmp(cmdtext, "/titik", true) || !strcmp(cmdtext, "/area", true))
    {
        format(out, sizeof out, "%s,%.3f,%.3f,%.3f\r\n", cmdtext[1], x, y, z);
        Catat(out);
        SendClientMessage(playerid, -1, "Tersimpan di scriptfiles/xstudgt_titik.txt");
        return 1;
    }
    if (!strcmp(cmdtext, "/hapus", true))
    {
        RemoveBuildingForPlayer(playerid, -1, x, y, z, 15.0);
        format(out, sizeof out, "RemoveBuildingForPlayer(playerid, -1, %.3f, %.3f, %.3f, 15.0);\r\n", x, y, z);
        Catat(out);
        SendClientMessage(playerid, -1, "Radius 15 dihapus. Relog untuk mengembalikan.");
        return 1;
    }
    return 0;
}
