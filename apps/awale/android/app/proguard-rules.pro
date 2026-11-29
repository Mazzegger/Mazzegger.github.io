# Règles R8 pour la version release.
#
# WorkManager (utilisé par le SDK Google Mobile Ads) crée sa base Room et ses
# workers par réflexion. Sans ces règles, R8 retire leurs constructeurs et
# l'application plante au démarrage :
# « Failed to create an instance of androidx.work.impl.WorkDatabase ».
-keep class * extends androidx.room.RoomDatabase { <init>(); }
-keep class androidx.work.impl.WorkDatabase_Impl { *; }
-keepclassmembers class * extends androidx.work.ListenableWorker {
    public <init>(android.content.Context, androidx.work.WorkerParameters);
}
-keep class * extends androidx.work.InputMerger { <init>(); }
