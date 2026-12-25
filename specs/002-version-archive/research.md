# Arşiv kararları

[Flow](https://ailist.flow-tube.org/) v44 örneğinde 30 geçiş var, toplam
2.283.627 bayt. İmzalı manifest her geçişin hedefini, yolunu, boyutunu ve
özetini içeriyor. Dosyalarda takvim tarihi yok. Tam listeyi her defasında
doğruladıktan sonra geçişleri geriye uygula. Bu işlem eski bir istemciyi
deltalarla güncellemez, güncel kayıt için daima 001 kuralları geçerlidir.

Git geçmişi alınan tam listeleri korur. Son durumda tek tam liste ve
sıkıştırılmış geçişler tutarak günlük indirme boyutunu sınırla. İlk
sürümden önce arşivlenen geçişlerde kaynak olarak onları imzalayan yayını göster.
